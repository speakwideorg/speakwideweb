"""
Speakwide Monthly Insights Article Generator

Drafts one Insights article a month with Claude and saves it to /articles with
frontmatter. The workflow opens a pull request with the draft and a list of
claims to check, so a person reviews every article before it goes live.

Environment:
  ANTHROPIC_API_KEY   required
  ARTICLE_MODEL       optional model override (default below)
  REVIEW_NOTES_PATH   optional file to write the reviewer checklist to
  GITHUB_OUTPUT       set by GitHub Actions; receives article_path and title
"""

import anthropic
import datetime
import os
import re
import sys

# Retired models return 404 (claude-sonnet-4-5 stopped working on 2026-11-30).
# When a model is retired, update this default or set ARTICLE_MODEL.
DEFAULT_MODEL = "claude-sonnet-5-5"
MODEL = os.environ.get("ARTICLE_MODEL") or DEFAULT_MODEL

ARTICLES_DIR = "articles"
REVIEW_DELIMITER = "===REVIEW-NOTES==="

# Topic pool. The script picks the first unpublished topic starting from this
# month's position, so published topics are never written again.
TOPICS = [
    {"title_hint": "The True Cost of Non-Compliance: Language Access Enforcement in Healthcare", "category": "compliance", "angle": "Explain how HHS OCR enforces Title VI and Section 1557 language access obligations. Describe only enforcement actions and resolution agreements you are confident are real, named with year; do not invent penalty amounts."},
    {"title_hint": "How Immigration Attorneys Use On-Demand Interpreters", "category": "legal", "angle": "Explain how qualified legal interpreters affect immigration hearings and attorney-client consultations. Cover EOIR interpreter practice at a general level and common pitfalls."},
    {"title_hint": "OSHA Safety Training for Multilingual Workforces: A Guide for Construction Companies", "category": "business", "angle": "Explain OSHA's requirement that training be presented in a manner and language employees understand (e.g. 29 CFR 1926.21 and OSHA's 2010 training policy statement). Practical compliance steps; do not overstate penalties."},
    {"title_hint": "The Interpreter Shortage: Why Qualified Professionals Are in High Demand", "category": "industry", "angle": "Explore the gap between demand and supply of qualified interpreters. Cite BLS Occupational Outlook data only at the level of detail you are sure of."},
    {"title_hint": "Telehealth and Language Access: Meeting LEP Patients Where They Are", "category": "medical", "angle": "How telehealth changed language access. Cover Section 1557 requirements for remote interpreting (45 CFR 92.201) and VRI quality standards."},
    {"title_hint": "What Makes a Certified Court Interpreter? Standards, Testing, and Ethics", "category": "legal", "angle": "Explain federal (FCICE) and state court certification and interpreter ethics. Do not cite case law unless you are certain of the holding."},
    {"title_hint": "Language Access in Mental Health: Why Accuracy Is Life-or-Death", "category": "medical", "angle": "Challenges of mental health interpretation: emotional nuance and trauma-informed practice. No invented outcome statistics."},
    {"title_hint": "The ROI of Professional Interpretation: A Business Case for Language Access", "category": "business", "angle": "Explain the cost and risk trade-offs of professional interpretation versus ad hoc interpreters. Use qualitative reasoning; include numbers only from named, verifiable sources."},
    {"title_hint": "Haitian Creole, Somali, and Pashto: Serving Underserved Language Communities", "category": "industry", "angle": "Spotlight high-need language communities in the US using Census ACS figures you are confident in, and the interpreter shortage they face."},
    {"title_hint": "How to Build a Language Access Plan for Your Organization", "category": "compliance", "angle": "Step-by-step guide to a language access plan: needs assessment, the four-factor analysis, procurement, training, and monitoring."},
    {"title_hint": "Real Estate and Language Barriers: Protecting LEP Buyers and Sellers", "category": "business", "angle": "Explain national-origin protections under the Fair Housing Act and HUD's 2016 guidance on LEP and fair housing, without overstating duties for private agents."},
    {"title_hint": "AI Translation vs. Human Interpreters: What Actually Works", "category": "industry", "angle": "Honest assessment of machine translation and AI interpreting, including Section 1557's human-review requirement for machine translation of critical content (45 CFR 92.201(c)(3))."},
]

SYSTEM_PROMPT = """You are the content editor for Speakwide, an on-demand interpreter marketplace
(VRI, OPI and on-site interpretation). You write Insights articles for law firms,
healthcare clinics, construction companies, HR departments and interpreters.

Style: authoritative but accessible, practical, no fluff. Length: 700-1000 words.

ACCURACY RULES (these matter more than style):
1. Never invent statistics, studies, surveys, dollar amounts, case names or quotes.
   Use a number only if you are confident it is real, and name its source and year
   in the sentence. If unsure, make the point without a number.
2. Current US legal context (as of late 2026; a lawyer reviews every article):
   - Title VI of the Civil Rights Act of 1964 is the foundation of language access
     duties for recipients of federal financial assistance.
   - For health programs, Section 1557 of the ACA and 45 CFR 92.201 require
     "qualified" interpreters and translators, limit using minors and companions as
     interpreters, and require human review of machine translation of critical content.
   - Executive Order 13166 was revoked by Executive Order 14224 (March 1, 2025), and
     DOJ rescinded its 2002 LEP guidance. Do not present EO 13166 as current.
   - HIPAA is a privacy and security law. It does NOT require language access or
     interpreters. Mention it only for safeguarding patient information.
   - ADA Title II/III and Section 504 cover effective communication for deaf and
     hard-of-hearing people (including ASL).
   - Say "qualified" interpreter when describing legal requirements; "certified" only
     for actual credentials (CCHI, NBCMI, court certification).
   - Don't call anything "mandatory" or a "requirement" unless a specific law or
     regulation says so; name it.
3. Speakwide claims: describe Speakwide only as a platform to request VRI, OPI and
   on-site interpreters. Do not claim a number of languages, match times,
   "100% certified", automatic compliance documentation, or that Speakwide makes a
   customer compliant.
4. Not legal advice: end with one sentence advising readers to consult counsel for
   their specific obligations.

OUTPUT FORMAT, exactly:
---
title: Full article title (no quotation marks)
date: YYYY-MM-DD
excerpt: 1-2 sentence summary under 200 characters (no quotation marks)
category: compliance|legal|medical|business|industry
---

[Article body in markdown]

===REVIEW-NOTES===
- One short bullet for EVERY factual, statistical or legal claim in the article, with the
  source you relied on and how confident you are (high/medium/low).
"""


def slugify(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s-]", "", text)
    text = re.sub(r"[\s-]+", "-", text).strip("-")
    return text[:80]


def clean_value(value):
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]
    return value.strip()


def existing_articles():
    """Returns (slugs, titles) of articles already in the repo."""
    slugs, titles = set(), []
    if not os.path.isdir(ARTICLES_DIR):
        return slugs, titles
    for name in sorted(os.listdir(ARTICLES_DIR)):
        if not re.search(r"\.mdx?$", name):
            continue
        slugs.add(re.sub(r"^\d{4}-\d{2}-\d{2}-", "", re.sub(r"\.mdx?$", "", name)))
        with open(os.path.join(ARTICLES_DIR, name), encoding="utf-8") as f:
            match = re.search(r"^title:\s*(.+)$", f.read(), re.MULTILINE)
        if match:
            titles.append(clean_value(match.group(1)))
    return slugs, titles


def is_published(topic, slugs, titles):
    hint_slug = slugify(topic["title_hint"])
    hint_words = set(hint_slug.split("-")[:5])
    for existing in slugs | {slugify(t) for t in titles}:
        if existing == hint_slug:
            return True
        # Same opening words = same topic, even if the model reworded the title
        if len(hint_words & set(existing.split("-")[:5])) >= 4:
            return True
    return False


def pick_topic(today, slugs, titles):
    start = today.month - 1
    for offset in range(len(TOPICS)):
        topic = TOPICS[(start + offset) % len(TOPICS)]
        if not is_published(topic, slugs, titles):
            return topic
    return None


def generate(topic, today, titles):
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    published = "\n".join(f"- {t}" for t in titles) or "- (none)"
    if topic:
        brief = (
            f"Title hint: {topic['title_hint']}\n"
            f"Category: {topic['category']}\n"
            f"Angle: {topic['angle']}\n"
        )
    else:
        brief = (
            "Every topic in the rotation is already published. Choose a NEW, useful topic "
            "for the same audience that does not duplicate any published title below.\n"
        )
    message = client.messages.create(
        model=MODEL,
        max_tokens=16000,
        system=SYSTEM_PROMPT,
        messages=[{
            "role": "user",
            "content": (
                f"Write a Speakwide Insights article.\n\n{brief}"
                f"Today: {today.isoformat()}\n\n"
                f"Already published (do not repeat):\n{published}\n"
            ),
        }],
    )
    if message.stop_reason == "max_tokens":
        sys.exit("Model output was cut off (max_tokens); not saving a partial article.")
    return "".join(block.text for block in message.content if block.type == "text")


def split_output(text):
    article, _, notes = text.partition(REVIEW_DELIMITER)
    article = article.strip()
    if not article.startswith("---"):
        # Tolerate a stray preamble before the frontmatter
        start = article.find("\n---")
        if start == -1:
            sys.exit("Model output has no frontmatter; not saving.")
        article = article[start + 1:]
    return article + "\n", notes.strip()


def normalize_frontmatter(article, today):
    match = re.match(r"^---\n([\s\S]*?)\n---\n?", article)
    if not match:
        sys.exit("Could not parse frontmatter; not saving.")
    fields = {}
    for line in match.group(1).splitlines():
        key, sep, value = line.partition(":")
        if sep:
            fields[key.strip()] = clean_value(value)
    fields["date"] = today.isoformat()
    for required in ("title", "excerpt", "category"):
        if not fields.get(required):
            sys.exit(f"Frontmatter is missing '{required}'; not saving.")
    frontmatter = "\n".join(
        f"{k}: {fields[k]}" for k in ("title", "date", "excerpt", "category")
    )
    return fields["title"], f"---\n{frontmatter}\n---\n\n" + article[match.end():].lstrip()


def write_output(name, value):
    path = os.environ.get("GITHUB_OUTPUT")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(f"{name}={value}\n")


def main():
    today = datetime.date.today()
    slugs, titles = existing_articles()
    topic = pick_topic(today, slugs, titles)
    print(f"Model: {MODEL}")
    print(f"Topic: {topic['title_hint'] if topic else '(model chooses a new topic)'}")

    article, notes = split_output(generate(topic, today, titles))
    title, article = normalize_frontmatter(article, today)

    slug = slugify(title) or f"article-{today.isoformat()}"
    if slug in slugs:
        sys.exit(f"An article with slug '{slug}' already exists; not overwriting.")
    path = os.path.join(ARTICLES_DIR, f"{today.isoformat()}-{slug}.md")
    os.makedirs(ARTICLES_DIR, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(article)
    print(f"Article saved: {path}")

    notes_path = os.environ.get("REVIEW_NOTES_PATH")
    if notes_path:
        with open(notes_path, "w", encoding="utf-8") as f:
            f.write(notes or "- (The model returned no review notes. Check every claim manually.)")

    write_output("article_path", path)
    write_output("title", title.replace("\n", " "))


if __name__ == "__main__":
    main()
