/* eslint-disable max-lines */
import assest from '@/json/assest';
import Wrapper from '@/layout/wrapper/Wrapper';
import {
  Box,
  Button,
  Container,
  Grid,
  IconButton,
  InputBase,
  Link as MuiLink,
  Stack,
  Typography,
} from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';
import NextLink from 'next/link';
import { useState } from 'react';

import {
  blue,
  blueLight,
  bluePale,
  border,
  lavender,
  lavenderPale,
  navy,
  navyMid,
  offWhite,
  shadowLg,
  shadowMd,
  textBody,
  textMuted,
} from '@/config/constants';

// ─── Shared sx helpers ───────────────────────────────────────────────────────
const sectionLabel: SxProps<Theme> = {
  fontFamily: 'Raleway, sans-serif',
  fontSize: 12,
  fontWeight: 700,
  color: blue,
  textTransform: 'uppercase',
  letterSpacing: '1.5px',
  mb: 1.5,
};

const sectionTitle: SxProps<Theme> = {
  fontFamily: 'Poppins, sans-serif',
  fontSize: { xs: 26, md: 42 },
  fontWeight: 800,
  color: '#0D0C2B',
  letterSpacing: '-1px',
  lineHeight: 1.1,
  mb: 2,
};

const sectionSub: SxProps<Theme> = {
  fontSize: 17,
  color: textBody,
  lineHeight: 1.65,
  maxWidth: 560,
  fontWeight: 400,
};

const pillBtn: SxProps<Theme> = {
  fontFamily: 'Raleway, sans-serif',
  fontWeight: 700,
  borderRadius: 50,
  textTransform: 'none',
  px: 3.5,
  py: 1.5,
};

// ─── Data ────────────────────────────────────────────────────────────────────
const trustItems = [
  '✅ HIPAA Compliant',
  '⚖️ Title VI Certified',
  '🦺 OSHA Ready',
  '🔒 GDPR & CCPA Protected',
  '🌎 Serving FL · CA · TX · NY',
  '📞 305-330-8071',
];

const marketStats = [
  { num: '$72.7B', label: 'Global language services (2024)', accent: true },
  { num: '$12.9B', label: 'Global interpretation segment', accent: false },
  { num: '$3.5B', label: 'U.S. interpretation market', accent: false },
  { num: '10.8%', label: 'CAGR to 2033', accent: true },
  {
    num: '68M+',
    label: 'U.S. residents speaking a non-English language at home (U.S. Census)',
    accent: false,
    full: true,
  },
];

const marketPoints = [
  {
    icon: '⚖️',
    bg: bluePale,
    title: 'Compliance Is Non-Negotiable',
    desc: 'Title VI, HIPAA, and OSHA require certified language access in healthcare, legal, and workplace settings — with real penalties for non-compliance.',
  },
  {
    icon: '🏢',
    bg: 'rgba(20,18,78,0.08)',
    title: 'SMBs Are Chronically Underserved',
    desc: 'Large agencies focus on enterprise clients. Law firms, clinics, and contractors have recurring needs but lack affordable, certified access — until now.',
  },
  {
    icon: '📱',
    bg: lavenderPale,
    title: 'Remote-First Demand Is Accelerating',
    desc: "Telehealth and virtual courts drove a permanent shift to VRI and OPI — both core to Speakwide's platform and growing at 10.8% CAGR through 2033.",
  },
];

const steps = [
  {
    num: '01',
    icon: '🏢',
    bg: 'rgba(20,18,78,0.08)',
    title: 'Create Your Profile',
    desc: 'Sign up as a business or interpreter. Tell us your industry, language needs, and preferred delivery mode — VRI, OPI, or on-site.',
  },
  {
    num: '02',
    icon: '🔍',
    bg: bluePale,
    title: 'Post a Request',
    desc: 'Describe your session: language pair, specialization (legal, medical, business), date/time, and format. On-demand or scheduled — your choice.',
  },
  {
    num: '03',
    icon: '⚡',
    bg: lavenderPale,
    title: 'Get Matched Instantly',
    desc: 'Our platform surfaces certified interpreters matching your needs within seconds. Review profiles, star ratings, certifications, and specializations.',
  },
  {
    num: '04',
    icon: '✅',
    bg: 'rgba(74,222,128,0.10)',
    title: 'Connect & Comply',
    desc: 'Start your session via video, phone, or in person. Compliance documentation and post-session feedback are auto-generated for every booking.',
  },
];

const services = [
  {
    icon: '📹',
    tag: 'Video Remote (VRI)',
    tagColor: '#fbbf24',
    tagBg: 'rgba(251,191,36,0.15)',
    title: 'Video Remote Interpreting',
    desc: 'Face-to-face interpretation via secure video — ideal for telehealth appointments, virtual court hearings, and remote corporate meetings. HIPAA-compliant infrastructure included.',
  },
  {
    icon: '📞',
    tag: 'Over-the-Phone (OPI)',
    tagColor: '#f472b6',
    tagBg: 'rgba(236,72,153,0.15)',
    title: 'Over-the-Phone Interpreting',
    desc: 'Instant, on-demand phone interpretation for quick client check-ins, emergency calls, and general business interactions where speed and simplicity matter most.',
  },
  {
    icon: '🤝',
    tag: 'On-Site',
    tagColor: '#2dd4bf',
    tagBg: 'rgba(20,184,166,0.15)',
    title: 'On-Site Interpretation',
    desc: 'In-person certified interpreters for situations requiring physical presence: medical procedures, legal depositions, immigration hearings, and high-stakes business negotiations.',
  },
  {
    icon: '⚖️',
    tag: 'Legal',
    tagColor: lavender,
    tagBg: 'rgba(195,163,255,0.2)',
    title: 'Legal Interpretation',
    desc: 'Certified court interpreters for immigration attorneys, public defenders, civil courts, and legal clinics. Spanish, Haitian Creole, Arabic, Mandarin, Russian, and more.',
  },
  {
    icon: '🏥',
    tag: 'Medical',
    tagColor: blueLight,
    tagBg: 'rgba(0,123,255,0.2)',
    title: 'Medical Interpretation',
    desc: 'HIPAA-compliant interpreters for FQHCs, urgent care, private practices, and telehealth providers. Full Title VI compliance documentation generated automatically per session.',
  },
  {
    icon: '💼',
    tag: 'Business',
    tagColor: '#4ade80',
    tagBg: 'rgba(74,222,128,0.15)',
    title: 'Business & Workplace',
    desc: 'OSHA-compliant multilingual safety training for construction and manufacturing. HR onboarding, corporate negotiations, and international business meetings in 200+ languages.',
  },
];

const features = [
  {
    icon: '🔄',
    bg: lavenderPale,
    title: 'Dual-Sided Marketplace',
    desc: 'Like Uber for language services — clients and certified interpreters each have their own tools, profiles, and workflows. Automatic matching, zero agency middlemen.',
  },
  {
    icon: '✅',
    bg: bluePale,
    title: '100% Certified & Vetted',
    desc: 'Every interpreter on Speakwide passes credential verification, language proficiency assessments, and a comprehensive onboarding interview. Medical and legal certification standards enforced.',
  },
  {
    icon: '💰',
    bg: 'rgba(20,18,78,0.08)',
    title: 'Transparent Pricing',
    desc: 'Clear subscription tiers and per-session fees with no hidden costs and no lengthy onboarding contracts. See exactly what you pay before you book — always.',
  },
  {
    icon: '📋',
    bg: 'rgba(74,222,128,0.10)',
    title: 'Auto Compliance Logs',
    desc: 'Post-session compliance documentation — interpreter certifications, session duration, language pair — generated automatically and stored for HIPAA and Title VI audit readiness.',
  },
  {
    icon: '⭐',
    bg: 'rgba(251,191,36,0.12)',
    title: 'Star Ratings & Reviews',
    desc: 'Rate every interpreter after each session. Build a favorites list for consistent service. Transparent reviews maintain quality across the entire marketplace.',
  },
  {
    icon: '📅',
    bg: 'rgba(251,113,133,0.12)',
    title: 'On-Demand & Scheduled',
    desc: 'Need an interpreter in the next 60 seconds or for a deposition next Thursday? Speakwide handles both with real-time booking and calendar management tools.',
  },
];

const bizPoints = [
  'Immigration attorneys, civil courts & legal clinics',
  'FQHCs, urgent care, private practices & telehealth',
  'Construction, logistics & manufacturing (OSHA)',
  'Real estate, HR departments & international business',
  'Transparent subscription plans — no hidden fees',
  'Compliance documentation auto-generated every session',
];

const interpPoints = [
  'Automated weekly payouts via Stripe — premium tiers get expedited access',
  'Your own professional profile with ratings & reviews',
  'Calendar management & availability tools',
  'Earnings dashboard & performance analytics',
  'Immediate access to legal, medical & business clients',
  'Work VRI, OPI, or on-site — your choice',
];

const complianceCards = [
  {
    icon: '🏥',
    title: 'HIPAA Compliance',
    desc: "Healthcare organizations must provide qualified interpreters under Title VI and HIPAA. Speakwide's infrastructure is built to meet both, with session logs available for audit at any time.",
    badge: 'Healthcare',
  },
  {
    icon: '⚖️',
    title: 'Title VI — Civil Rights Act',
    desc: 'Federal law requires language access for LEP individuals in any federally funded program. Speakwide ensures your organization stays compliant with certified, documented interpretation on every session.',
    badge: 'Legal · Healthcare',
  },
  {
    icon: '🦺',
    title: 'OSHA Safety Communication',
    desc: 'OSHA mandates safety training in the language employees understand. Speakwide provides multilingual safety interpreters for construction, manufacturing, and logistics operations.',
    badge: 'Workplace',
  },
  {
    icon: '🔒',
    title: 'GDPR & CCPA Protection',
    desc: 'All user data is protected under GDPR and CCPA frameworks with advanced security measures, encrypted communication channels, and clear data retention policies.',
    badge: 'All Industries',
  },
  {
    icon: '📜',
    title: 'Interpreter Certification Standards',
    desc: 'All interpreters are vetted for credentials, language proficiency, and professional conduct before listing on the platform. Certification documents are stored and accessible on demand.',
    badge: 'Platform-Wide',
  },
  {
    icon: '📋',
    title: 'Audit-Ready Documentation',
    desc: 'Every session generates a compliance log including interpreter certification, session duration, language pair, and client confirmation — ready for regulatory review at any time.',
    badge: 'All Industries',
  },
];

const pricingPlans = [
  {
    featured: false,
    name: 'Pay-As-You-Go',
    desc: 'Perfect for occasional interpretation needs with no recurring commitment required.',
    amount: '$0',
    period: '/month + per-session fees',
    features: [
      'Access to all certified interpreters',
      'VRI, OPI & on-site booking',
      'Session compliance documentation',
      'Star ratings & interpreter reviews',
      'No monthly minimum',
    ],
    cta: 'Get Started Free',
    href: 'https://speakwide.com',
  },
  {
    featured: true,
    popular: true,
    name: 'Business Subscription',
    desc: 'For clinics, law firms, and businesses with recurring interpretation needs.',
    amount: 'Custom',
    period: '/month, tiered by volume',
    features: [
      'Everything in Pay-As-You-Go',
      'Discounted per-session rates',
      'Priority interpreter matching',
      'Dedicated account support',
      'Advanced compliance reporting',
      'Interpreter favorites & booking history',
    ],
    cta: 'Subscribe Now',
    href: 'https://speakwide.com',
  },
  {
    featured: false,
    name: 'Interpreter Pro',
    desc: "For certified interpreters ready to grow their practice on Speakwide's platform.",
    amount: 'Custom',
    period: '/month subscription',
    features: [
      'Professional profile & visibility boost',
      'Priority booking queue access',
      'Expedited weekly payouts via Stripe',
      'Earnings & performance analytics',
      'Calendar & availability management',
    ],
    cta: 'Join as Interpreter',
    href: 'https://speakwide.com',
  },
];

const testimonials = [
  {
    initials: 'RC',
    name: 'Roberto Castillo',
    role: 'Immigration Attorney, Miami FL',
    bg: 'linear-gradient(135deg,#7C3AED,#C3A3FF)',
    quote:
      'We needed a certified Spanish interpreter for an immigration hearing with 24 hours notice. Speakwide matched us in under a minute — and the compliance documentation was ready automatically. Absolutely game-changing for our firm.',
  },
  {
    initials: 'DN',
    name: 'Dr. Diane Nguyen',
    role: 'Medical Director, Broward County FQHC',
    bg: 'linear-gradient(135deg,#0369A1,#60aaff)',
    quote:
      'As an FQHC, we see LEP patients every single day. Speakwide gave us HIPAA-compliant video interpreting that our staff can actually use. We went from scrambling to having certified interpreters available in minutes.',
  },
  {
    initials: 'YM',
    name: 'Yara Mansouri',
    role: 'Certified Arabic Interpreter, Orlando FL',
    bg: 'linear-gradient(135deg,#059669,#34d399)',
    quote:
      "I've been freelancing for 8 years. Speakwide gives me a consistent pipeline of quality bookings, transparent weekly payouts, and a professional profile clients trust. I wish this platform existed years ago.",
  },
];

const faqs = [
  {
    q: 'What types of businesses use Speakwide?',
    a: 'Immigration law firms, FQHCs, urgent care clinics, private practices, construction and logistics companies, HR departments, real estate professionals, and any organization serving Limited English Proficient (LEP) populations.',
  },
  {
    q: 'Are all interpreters on Speakwide certified?',
    a: 'Yes. Every interpreter passes credential verification, language proficiency assessment, and a comprehensive onboarding interview. Only certified professionals meeting medical and legal standards are approved for the platform.',
  },
  {
    q: 'What languages does Speakwide support?',
    a: '200+ languages including high-demand (Spanish, Mandarin, Arabic, Vietnamese, Russian, Haitian Creole) and underserved languages (Burmese, Somali, Pashto) — critical for rural areas and refugee-heavy regions.',
  },
  {
    q: 'How does Speakwide handle HIPAA and Title VI compliance?',
    a: 'Every session auto-generates a compliance log including interpreter certification, session duration, language pair, and confirmation. Our infrastructure meets HIPAA requirements and provides full Title VI audit documentation on demand.',
  },
  {
    q: 'What delivery modes are available?',
    a: 'Speakwide offers Video Remote Interpreting (VRI) for telehealth and virtual hearings, Over-the-Phone Interpreting (OPI) for quick on-demand sessions, and On-Site interpretation for depositions, medical procedures, and in-person meetings.',
  },
  {
    q: 'How do interpreters get paid?',
    a: 'Interpreters are paid automatically every week via Stripe. Premium interpreter subscription tiers qualify for expedited payment access. All payout tracking and earnings history are available in the interpreter dashboard.',
  },
  {
    q: 'Can I book an interpreter on short notice?',
    a: 'Yes — on-demand bookings are available with an average match time under 60 seconds. Scheduled sessions can be booked days or weeks in advance with calendar management and automated reminders built in.',
  },
  {
    q: 'Where does Speakwide currently operate?',
    a: "Speakwide's initial focus is Florida, California, Texas, and New York — the highest LEP-density states. Active outreach through ATIF, FRID, and BNI chapters in Miami and Broward counties. National expansion follows in Phase 2.",
  },
];

const footerPlatform = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Services', href: '#services' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Log In', href: 'https://speakwide.com' },
  { label: 'Create Profile', href: 'https://speakwide.com' },
];

const footerIndustries = [
  { label: 'Legal & Immigration', href: '#services' },
  { label: 'Healthcare & FQHC', href: '#services' },
  { label: 'Business & HR', href: '#services' },
  { label: 'Construction & OSHA', href: '#services' },
  { label: 'Government & Education', href: '#services' },
];

const footerCompany = [
  { label: 'About Us', href: '/about' },
  { label: 'FAQ', href: '#faq' },
  { label: 'For Interpreters', href: '#for-interpreters' },
  { label: 'Compliance', href: '#compliance' },
  { label: 'Contact', href: 'tel:3053308071' },
];

// ─── Component ───────────────────────────────────────────────────────────────
function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Services', href: '#services' },
    { label: 'Why Speakwide', href: '#why' },
    { label: 'For Interpreters', href: '#for-interpreters' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
    // { label: 'Download App', href: '#app-download' },
  ];

  return (
    <Wrapper hideHeader>
      <Box
        component='nav'
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 200,
          bgcolor: 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${border}`,
        }}
      >
        <Container
          maxWidth='lg'
          sx={{
            minHeight: 72,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 3,
            py: { xs: 1.25, md: 0 },
          }}
        >
          <MuiLink
            component={NextLink}
            href='/about'
            underline='none'
            sx={{ display: 'inline-flex' }}
          >
            <Box
              component='img'
              src={assest.logo_img}
              alt='Speakwide'
              sx={{ height: { xs: 34, md: 40 }, width: 'auto', display: 'block' }}
            />
          </MuiLink>

          <Stack
            direction='row'
            spacing={2}
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
            }}
          >
            {navLinks.map(link => (
              <MuiLink
                key={link.label}
                component={NextLink}
                href={link.href}
                underline='none'
                sx={{
                  fontSize: 14,
                  fontWeight: 500,
                  color: textBody,
                  transition: 'color 0.2s',
                  '&:hover': { color: blue },
                }}
              >
                {link.label}
              </MuiLink>
            ))}
          </Stack>

          <Stack direction='row' spacing={1.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
            <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
              <Button
                variant='outlined'
                sx={{
                  fontFamily: 'Raleway, sans-serif',
                  fontSize: 14,
                  fontWeight: 600,
                  textTransform: 'none',
                  color: navy,
                  borderColor: navy,
                  borderRadius: 50,
                  px: 3,
                  py: 1.1,
                  '&:hover': {
                    bgcolor: navy,
                    borderColor: navy,
                    color: '#fff',
                  },
                }}
              >
                Log In
              </Button>
            </MuiLink>
            <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
              <Button
                variant='contained'
                sx={{
                  fontFamily: 'Raleway, sans-serif',
                  fontSize: 14,
                  fontWeight: 600,
                  textTransform: 'none',
                  color: '#fff',
                  bgcolor: blue,
                  borderRadius: 50,
                  px: 3,
                  py: 1.1,
                  boxShadow: '0 4px 16px rgba(0,123,255,0.3)',
                  '&:hover': {
                    bgcolor: navy,
                    borderColor: navy,
                    color: '#fff',
                  },
                }}
              >
                Create Profile
              </Button>
            </MuiLink>
          </Stack>

          <IconButton
            aria-label='Open navigation menu'
            onClick={() => setMobileMenuOpen(open => !open)}
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
              color: navy,
              border: `1px solid ${border}`,
              borderRadius: 2,
            }}
          >
            <Stack spacing={0.5}>
              {[0, 1, 2].map(line => (
                <Box
                  key={line}
                  sx={{
                    width: 20,
                    height: 2,
                    borderRadius: 2,
                    bgcolor: navy,
                  }}
                />
              ))}
            </Stack>
          </IconButton>
        </Container>

        <Box
          sx={{
            display: { xs: mobileMenuOpen ? 'block' : 'none', md: 'none' },
            borderTop: `1px solid ${border}`,
            bgcolor: 'rgba(255,255,255,0.98)',
          }}
        >
          <Container maxWidth='lg' sx={{ py: 2.25 }}>
            <Stack spacing={1.5}>
              {navLinks.map(link => (
                <MuiLink
                  key={link.label}
                  component={NextLink}
                  href={link.href}
                  underline='none'
                  onClick={() => setMobileMenuOpen(false)}
                  sx={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: textBody,
                    py: 0.25,
                  }}
                >
                  {link.label}
                </MuiLink>
              ))}
              <Stack direction='column' spacing={1.25} pt={1}>
                <MuiLink
                  component={NextLink}
                  href='https://speakwide.com'
                  underline='none'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    fullWidth
                    variant='outlined'
                    sx={{
                      fontFamily: 'Raleway, sans-serif',
                      fontSize: 14,
                      fontWeight: 600,
                      textTransform: 'none',
                      color: navy,
                      borderColor: navy,
                      borderRadius: 50,
                      py: 1.1,
                    }}
                  >
                    Log In
                  </Button>
                </MuiLink>
                <MuiLink
                  component={NextLink}
                  href='https://speakwide.com'
                  underline='none'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    fullWidth
                    variant='contained'
                    sx={{
                      fontFamily: 'Raleway, sans-serif',
                      fontSize: 14,
                      fontWeight: 600,
                      textTransform: 'none',
                      color: '#fff',
                      bgcolor: blue,
                      borderRadius: 50,
                      py: 1.1,
                      boxShadow: '0 4px 16px rgba(0,123,255,0.3)',
                      '&:hover': {
                        bgcolor: '#0069d9',
                        boxShadow: '0 4px 16px rgba(0,123,255,0.3)',
                      },
                    }}
                  >
                    Create Profile
                  </Button>
                </MuiLink>
              </Stack>
            </Stack>
          </Container>
        </Box>
      </Box>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <Box
        component='section'
        sx={{
          background: `linear-gradient(140deg,#0d0b38 0%,${navy} 45%,#1d1a6a 100%)`,
          py: { xs: 8, md: 12.5 },
          overflow: 'hidden',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -200,
            right: -100,
            width: 700,
            height: 700,
            borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(195,163,255,0.12) 0%,transparent 65%)',
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: -150,
            left: -100,
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(0,123,255,0.10) 0%,transparent 65%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth='lg' sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={{ xs: 4, md: 7.5 }} alignItems='center'>
            {/* Left copy */}
            <Grid item xs={12} md={6}>
              {/* Badge */}
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  background: 'rgba(195,163,255,0.15)',
                  color: lavender,
                  fontFamily: 'Raleway, sans-serif',
                  fontSize: { xs: 11, sm: 12 },
                  fontWeight: 700,
                  px: 2,
                  py: 0.75,
                  borderRadius: 50,
                  border: '1px solid rgba(195,163,255,0.3)',
                  mb: 3,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  maxWidth: '100%',
                  textAlign: 'center',
                }}
              >
                <Box
                  component='span'
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    bgcolor: lavender,
                    '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
                    animation: 'pulse 2s infinite',
                  }}
                />
                On-Demand Interpreter Marketplace
              </Box>

              <Typography
                component='h1'
                sx={{
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: { xs: 32, md: 54 },
                  fontWeight: 800,
                  lineHeight: 1.08,
                  letterSpacing: '-1.5px',
                  color: '#fff',
                  mb: 2.75,
                }}
              >
                Transforming Language
                <br />
                Services{' '}
                <Box component='span' sx={{ color: lavender }}>
                  Through
                </Box>{' '}
                <br />
                <Box component='span' sx={{ color: blueLight }}>
                  Technology
                </Box>
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 15, md: 17 },
                  color: 'rgba(255,255,255,0.70)',
                  lineHeight: 1.7,
                  mb: 4.75,
                  maxWidth: 490,
                }}
              >
                Speakwide connects businesses with certified, vetted professional interpreters —
                instantly. Legal, medical, and corporate interpretation via video, phone, or
                on-site. HIPAA compliant. Transparently priced. Always on demand.
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.75}
                flexWrap='wrap'
                mb={6.5}
                sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
              >
                <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
                  <Button
                    variant='contained'
                    sx={{
                      ...pillBtn,
                      width: { xs: '100%', sm: 'auto' },
                      bgcolor: lavender,
                      color: navy,
                      boxShadow: '0 6px 24px rgba(195,163,255,0.4)',
                      '&:hover': { bgcolor: '#d4b8ff', transform: 'translateY(-2px)' },
                    }}
                  >
                    Get Started Free
                  </Button>
                </MuiLink>
                <MuiLink component={NextLink} href='#how-it-works' underline='none'>
                  <Button
                    variant='outlined'
                    sx={{
                      ...pillBtn,
                      width: { xs: '100%', sm: 'auto' },
                      color: 'rgba(255,255,255,0.9)',
                      borderColor: 'rgba(255,255,255,0.25)',
                      bgcolor: 'rgba(255,255,255,0.10)',
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.18)',
                        borderColor: 'rgba(255,255,255,0.4)',
                      },
                    }}
                  >
                    See How It Works
                  </Button>
                </MuiLink>
              </Stack>

              {/* Stats */}
              <Stack
                direction='row'
                spacing={4}
                flexWrap='wrap'
                sx={{ pt: 4, borderTop: '1px solid rgba(255,255,255,0.12)' }}
              >
                {[
                  { num: '200+', label: 'Languages Supported' },
                  { num: '100%', label: 'Certified Interpreters' },
                  { num: '$9.3B', label: 'U.S. TAM we serve' },
                  { num: '<60s', label: 'Avg. Match Time' },
                ].map(s => (
                  <Box key={s.label}>
                    <Typography
                      sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: 28,
                        fontWeight: 800,
                        color: '#fff',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      {s.num}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', mt: 0.25 }}>
                      {s.label}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Grid>

            {/* Right — interpreter card */}
            <Grid item xs={12} md={6}>
              <Box sx={{ position: 'relative' }}>
                {/* Float badge top */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: { xs: 12, sm: -20 },
                    right: { xs: 12, sm: -20 },
                    background: '#fff',
                    borderRadius: 2,
                    boxShadow: shadowMd,
                    px: 1.75,
                    py: 1.25,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    fontSize: 13,
                    fontWeight: 600,
                    border: `1px solid ${border}`,
                    zIndex: 2,
                    maxWidth: { xs: 'calc(100% - 24px)', sm: 'none' },
                  }}
                >
                  <span>✅</span> HIPAA &amp; Title VI Compliant
                </Box>

                {/* Card */}
                <Box
                  sx={{
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 4,
                    p: { xs: 2, sm: 3.5 },
                    boxShadow: shadowLg,
                  }}
                >
                  <Stack
                    direction='row'
                    justifyContent='space-between'
                    alignItems='flex-start'
                    mb={2.5}
                  >
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: 'Poppins, sans-serif',
                          fontSize: 14,
                          fontWeight: 700,
                          color: 'rgba(255,255,255,0.9)',
                        }}
                      >
                        Available Interpreters
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.40)', mt: 0.25 }}>
                        Matched to your request
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#4ade80',
                        bgcolor: 'rgba(74,222,128,0.10)',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 50,
                        border: '1px solid rgba(74,222,128,0.25)',
                      }}
                    >
                      <Box
                        component='span'
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          bgcolor: '#4ade80',
                          '@keyframes pulse': {
                            '0%,100%': { opacity: 1 },
                            '50%': { opacity: 0.3 },
                          },
                          animation: 'pulse 1.5s infinite',
                        }}
                      />
                      Live
                    </Box>
                  </Stack>

                  <Stack spacing={1.25} mb={2.25}>
                    {[
                      {
                        initials: 'MR',
                        bg: 'linear-gradient(135deg,#7C3AED,#C3A3FF)',
                        name: 'Maria Rodriguez',
                        langs: 'Spanish · English · Portuguese',
                        type: 'Legal',
                        typeBg: 'rgba(195,163,255,0.2)',
                        typeColor: lavender,
                        rate: '$65/hr',
                      },
                      {
                        initials: 'JC',
                        bg: 'linear-gradient(135deg,#0369A1,#60aaff)',
                        name: 'James Chen',
                        langs: 'Mandarin · Cantonese · English',
                        type: 'Medical',
                        typeBg: 'rgba(0,123,255,0.2)',
                        typeColor: blueLight,
                        rate: '$72/hr',
                      },
                      {
                        initials: 'AF',
                        bg: 'linear-gradient(135deg,#059669,#34d399)',
                        name: 'Amina Farah',
                        langs: 'Arabic · Somali · French',
                        type: 'Business',
                        typeBg: 'rgba(74,222,128,0.15)',
                        typeColor: '#4ade80',
                        rate: '$68/hr',
                      },
                    ].map(interp => (
                      <Stack
                        key={interp.initials}
                        direction='row'
                        alignItems='center'
                        spacing={1.5}
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.05)',
                          borderRadius: 2,
                          p: '12px 14px',
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: interp.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: 14,
                            fontWeight: 700,
                            color: '#fff',
                            flexShrink: 0,
                          }}
                        >
                          {interp.initials}
                        </Box>
                        <Box flex={1}>
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: 'rgba(255,255,255,0.9)',
                              fontFamily: 'Poppins, sans-serif',
                            }}
                          >
                            {interp.name}
                          </Typography>
                          <Typography
                            sx={{ fontSize: 11, color: 'rgba(255,255,255,0.42)', mt: 0.125 }}
                          >
                            {interp.langs}
                          </Typography>
                        </Box>
                        <Box textAlign='right'>
                          <Box
                            sx={{
                              display: 'inline-block',
                              fontSize: 10,
                              fontWeight: 700,
                              px: 1.125,
                              py: 0.375,
                              borderRadius: 50,
                              mb: 0.375,
                              bgcolor: interp.typeBg,
                              color: interp.typeColor,
                            }}
                          >
                            {interp.type}
                          </Box>
                          <Typography
                            sx={{ fontSize: 13, fontWeight: 700, color: '#fff', display: 'block' }}
                          >
                            {interp.rate}
                          </Typography>
                        </Box>
                      </Stack>
                    ))}
                  </Stack>

                  <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
                    <Button
                      fullWidth
                      sx={{
                        fontFamily: 'Raleway, sans-serif',
                        fontSize: 14,
                        fontWeight: 700,
                        color: navy,
                        bgcolor: lavender,
                        borderRadius: 2,
                        py: 1.625,
                        textTransform: 'none',
                        '&:hover': { bgcolor: '#d4b8ff' },
                      }}
                    >
                      Book an Interpreter Now
                    </Button>
                  </MuiLink>
                </Box>

                {/* Float badge bottom */}
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: { xs: 12, sm: -18 },
                    left: { xs: 12, sm: -18 },
                    background: '#fff',
                    borderRadius: 2,
                    boxShadow: shadowMd,
                    px: 1.75,
                    py: 1.25,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    fontSize: 13,
                    fontWeight: 600,
                    border: `1px solid ${border}`,
                    zIndex: 2,
                    maxWidth: { xs: 'calc(100% - 24px)', sm: 'none' },
                  }}
                >
                  <span>⚡</span> Avg. match time under 60 seconds
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── TRUST BAR ────────────────────────────────────────────────────── */}
      <Box sx={{ bgcolor: navy, py: 2.25 }}>
        <Container maxWidth='lg'>
          <Stack direction='row' justifyContent='center' flexWrap='wrap' gap={5}>
            {trustItems.map(item => (
              <Typography
                key={item}
                sx={{
                  color: 'rgba(255,255,255,0.72)',
                  fontSize: 13,
                  fontWeight: 500,
                  fontFamily: 'Raleway, sans-serif',
                }}
              >
                {item}
              </Typography>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* ── MARKET CONTEXT ───────────────────────────────────────────────── */}
      <Box component='section' sx={{ bgcolor: offWhite, py: 12 }}>
        <Container maxWidth='lg'>
          <Grid container spacing={6} alignItems='center'>
            <Grid item xs={12} md={6}>
              <Typography sx={sectionLabel}>The Opportunity</Typography>
              <Typography sx={sectionTitle}>
                A $9.3 Billion Market{' '}
                <Box component='span' sx={{ color: blue }}>
                  Underserved
                </Box>{' '}
                by Legacy Providers
              </Typography>
              <Typography sx={{ ...sectionSub, mb: 3.5 }}>
                Over 68 million people in the U.S. speak a language other than English at home.
                Federal laws mandate certified language access — yet small and midsize businesses
                are left without affordable, reliable options. Speakwide fills that gap.
              </Typography>
              <Stack spacing={1.75}>
                {marketPoints.map(pt => (
                  <Stack
                    key={pt.title}
                    direction='row'
                    spacing={1.75}
                    alignItems='flex-start'
                    sx={{
                      bgcolor: '#fff',
                      p: '16px 18px',
                      borderRadius: 2,
                      border: `1px solid ${border}`,
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 17,
                        bgcolor: pt.bg,
                        flexShrink: 0,
                      }}
                    >
                      {pt.icon}
                    </Box>
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: 'Poppins, sans-serif',
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#0D0C2B',
                          mb: 0.375,
                        }}
                      >
                        {pt.title}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: textBody, lineHeight: 1.5 }}>
                        {pt.desc}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grid container spacing={1.75}>
                {marketStats.map(s => (
                  <Grid item xs={s.full ? 12 : 6} key={s.label}>
                    <Box
                      sx={{
                        bgcolor: s.accent ? navy : '#fff',
                        borderRadius: 3,
                        border: `1px solid ${s.accent ? 'transparent' : border}`,
                        p: 2.75,
                        textAlign: 'center',
                        transition: 'box-shadow 0.2s',
                        '&:hover': { boxShadow: shadowMd },
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: 'Poppins, sans-serif',
                          fontSize: 30,
                          fontWeight: 800,
                          color: s.accent ? lavender : navy,
                          letterSpacing: '-1px',
                        }}
                      >
                        {s.num}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: s.accent ? 'rgba(255,255,255,0.50)' : textMuted,
                          mt: 0.5,
                        }}
                      >
                        {s.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <Box component='section' id='how-it-works' sx={{ py: 12 }}>
        <Container maxWidth='lg'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>How It Works</Typography>
            <Typography sx={sectionTitle}>
              Book a Certified Interpreter{' '}
              <Box component='span' sx={{ color: blue }}>
                in Minutes
              </Box>
            </Typography>
            <Typography sx={{ ...sectionSub, mx: 'auto' }}>
              Our platform automatically matches your request to the right certified interpreter —
              no phone calls, no agency middlemen, no waiting.
            </Typography>
          </Box>
          <Grid container spacing={2.25}>
            {steps.map((step, i) => (
              <Grid item xs={12} sm={6} md={3} key={step.num}>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    borderRadius: 3,
                    border: `1px solid ${border}`,
                    p: '30px 22px',
                    textAlign: 'center',
                    position: 'relative',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    '&:hover': { boxShadow: shadowMd, transform: 'translateY(-4px)' },
                  }}
                >
                  {i < steps.length - 1 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 50,
                        right: -10,
                        width: 20,
                        height: 2,
                        background: `linear-gradient(90deg,${lavender},${blue})`,
                        display: { xs: 'none', md: 'block' },
                      }}
                    />
                  )}
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 46,
                      fontWeight: 900,
                      lineHeight: 1,
                      mb: 1.25,
                      color: 'transparent',
                      WebkitTextStroke: `2px ${lavender}`,
                    }}
                  >
                    {step.num}
                  </Typography>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: '13px',
                      mx: 'auto',
                      mb: 1.75,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      bgcolor: step.bg,
                    }}
                  >
                    {step.icon}
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#0D0C2B',
                      mb: 1,
                    }}
                  >
                    {step.title}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: textBody, lineHeight: 1.6 }}>
                    {step.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── SERVICES ─────────────────────────────────────────────────────── */}
      <Box component='section' id='services' sx={{ bgcolor: navy, py: 12 }}>
        <Container maxWidth='lg'>
          <Box mb={6.75}>
            <Typography sx={{ ...sectionLabel, color: lavender }}>What We Offer</Typography>
            <Typography sx={{ ...sectionTitle, color: '#fff' }}>
              Professional Interpretation for{' '}
              <Box component='span' sx={{ color: lavender }}>
                Every Context
              </Box>
            </Typography>
            <Typography sx={{ ...sectionSub, color: 'rgba(255,255,255,0.62)' }}>
              From emergency medical consultations to complex legal depositions — Speakwide covers
              every industry, delivery format, and compliance requirement.
            </Typography>
          </Box>
          <Grid container spacing={2.25}>
            {services.map(svc => (
              <Grid item xs={12} sm={6} md={4} key={svc.title}>
                <Box
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    borderRadius: 3,
                    p: '30px 24px',
                    height: '100%',
                    transition: 'background 0.2s, border-color 0.2s, transform 0.2s',
                    '&:hover': {
                      bgcolor: 'rgba(195,163,255,0.08)',
                      borderColor: 'rgba(195,163,255,0.3)',
                      transform: 'translateY(-4px)',
                    },
                  }}
                >
                  <Typography sx={{ fontSize: 34, mb: 1.75, display: 'block' }}>
                    {svc.icon}
                  </Typography>
                  <Box
                    sx={{
                      display: 'inline-block',
                      fontFamily: 'Raleway, sans-serif',
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 50,
                      mb: 1.5,
                      bgcolor: svc.tagBg,
                      color: svc.tagColor,
                    }}
                  >
                    {svc.tag}
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 17,
                      fontWeight: 700,
                      color: '#fff',
                      mb: 1.25,
                    }}
                  >
                    {svc.title}
                  </Typography>
                  <Typography
                    sx={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}
                  >
                    {svc.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── WHY SPEAKWIDE ────────────────────────────────────────────────── */}
      <Box component='section' id='why' sx={{ bgcolor: offWhite, py: 12 }}>
        <Container maxWidth='lg'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>Why Speakwide</Typography>
            <Typography sx={sectionTitle}>
              Built Different From{' '}
              <Box component='span' sx={{ color: blue }}>
                Day One
              </Box>
            </Typography>
            <Typography sx={{ ...sectionSub, mx: 'auto' }}>
              Legacy agencies offer opaque pricing, slow onboarding, and no quality control.
              Speakwide was designed to solve every one of those problems.
            </Typography>
          </Box>
          <Grid container spacing={2.75}>
            {features.map(f => (
              <Grid item xs={12} sm={6} md={4} key={f.title}>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    borderRadius: 3,
                    border: `1px solid ${border}`,
                    p: '30px 24px',
                    height: '100%',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    '&:hover': { boxShadow: shadowMd, transform: 'translateY(-4px)' },
                  }}
                >
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      mb: 2,
                      bgcolor: f.bg,
                    }}
                  >
                    {f.icon}
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#0D0C2B',
                      mb: 1.125,
                    }}
                  >
                    {f.title}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: textBody, lineHeight: 1.65 }}>
                    {f.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── WHO IT'S FOR ─────────────────────────────────────────────────── */}
      <Box component='section' id='for-interpreters' sx={{ py: 12 }}>
        <Container maxWidth='lg'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>Who It's For</Typography>
            <Typography sx={sectionTitle}>
              Built for{' '}
              <Box component='span' sx={{ color: blue }}>
                Both Sides
              </Box>{' '}
              of the Conversation
            </Typography>
          </Box>
          <Grid container spacing={3.25}>
            {/* Businesses */}
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  bgcolor: offWhite,
                  borderRadius: 4,
                  p: { xs: '36px 28px', md: '46px 38px' },
                  border: `1px solid ${border}`,
                  height: '100%',
                }}
              >
                <Box
                  sx={{
                    display: 'inline-block',
                    fontFamily: 'Raleway, sans-serif',
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    px: 1.75,
                    py: 0.625,
                    borderRadius: 50,
                    mb: 2.25,
                    bgcolor: bluePale,
                    color: blue,
                  }}
                >
                  For Businesses
                </Box>
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: 24,
                    fontWeight: 800,
                    color: '#0D0C2B',
                    mb: 1.5,
                    letterSpacing: '-0.5px',
                    lineHeight: 1.2,
                  }}
                >
                  Find the Right Interpreter, Every Time
                </Typography>
                <Typography sx={{ fontSize: 15, lineHeight: 1.65, mb: 3.25, color: textBody }}>
                  Whether you're a law firm, clinic, construction company, or HR department —
                  Speakwide gives you on-demand access to certified professionals who understand
                  your industry's compliance requirements.
                </Typography>
                <Stack component='ul' spacing={1.5} sx={{ listStyle: 'none', p: 0, mb: 4.25 }}>
                  {bizPoints.map(pt => (
                    <Stack
                      component='li'
                      key={pt}
                      direction='row'
                      spacing={1.375}
                      alignItems='flex-start'
                      sx={{ fontSize: 14, color: '#0D0C2B' }}
                    >
                      <Box
                        component='span'
                        sx={{ color: blue, fontWeight: 800, fontSize: 15, flexShrink: 0, mt: 0.25 }}
                      >
                        ✓
                      </Box>
                      {pt}
                    </Stack>
                  ))}
                </Stack>
                <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
                  <Button
                    sx={{
                      ...pillBtn,
                      bgcolor: blue,
                      color: '#fff',
                      boxShadow: '0 4px 16px rgba(0,123,255,0.3)',
                      '&:hover': { bgcolor: '#0069d9', transform: 'translateY(-2px)' },
                    }}
                  >
                    Start as a Business →
                  </Button>
                </MuiLink>
              </Box>
            </Grid>
            {/* Interpreters */}
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  bgcolor: navy,
                  borderRadius: 4,
                  p: { xs: '36px 28px', md: '46px 38px' },
                  height: '100%',
                }}
              >
                <Box
                  sx={{
                    display: 'inline-block',
                    fontFamily: 'Raleway, sans-serif',
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    px: 1.75,
                    py: 0.625,
                    borderRadius: 50,
                    mb: 2.25,
                    bgcolor: 'rgba(195,163,255,0.2)',
                    color: lavender,
                  }}
                >
                  For Interpreters
                </Box>
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: 24,
                    fontWeight: 800,
                    color: '#fff',
                    mb: 1.5,
                    letterSpacing: '-0.5px',
                    lineHeight: 1.2,
                  }}
                >
                  Grow Your Practice on Your Schedule
                </Typography>
                <Typography
                  sx={{ fontSize: 15, lineHeight: 1.65, mb: 3.25, color: 'rgba(255,255,255,0.60)' }}
                >
                  Join Speakwide's growing network of certified interpreters. Earn more with
                  transparent payouts, build your professional profile, and get a consistent
                  pipeline of vetted bookings.
                </Typography>
                <Stack component='ul' spacing={1.5} sx={{ listStyle: 'none', p: 0, mb: 4.25 }}>
                  {interpPoints.map(pt => (
                    <Stack
                      component='li'
                      key={pt}
                      direction='row'
                      spacing={1.375}
                      alignItems='flex-start'
                      sx={{ fontSize: 14, color: 'rgba(255,255,255,0.82)' }}
                    >
                      <Box
                        component='span'
                        sx={{
                          color: lavender,
                          fontWeight: 800,
                          fontSize: 15,
                          flexShrink: 0,
                          mt: 0.25,
                        }}
                      >
                        ✓
                      </Box>
                      {pt}
                    </Stack>
                  ))}
                </Stack>
                <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
                  <Button
                    sx={{
                      ...pillBtn,
                      bgcolor: lavender,
                      color: navy,
                      boxShadow: '0 4px 16px rgba(195,163,255,0.35)',
                      '&:hover': { bgcolor: '#d4b8ff', transform: 'translateY(-2px)' },
                    }}
                  >
                    Join as an Interpreter →
                  </Button>
                </MuiLink>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── COMPLIANCE ───────────────────────────────────────────────────── */}
      <Box component='section' id='compliance' sx={{ bgcolor: offWhite, py: 12 }}>
        <Container maxWidth='lg'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>Compliance Built In</Typography>
            <Typography sx={sectionTitle}>
              Meet Every{' '}
              <Box component='span' sx={{ color: blue }}>
                Regulatory Requirement
              </Box>
            </Typography>
            <Typography sx={{ ...sectionSub, mx: 'auto' }}>
              Speakwide is designed from the ground up for regulated industries. Every session is
              logged. Every interpreter is verified. Every document is audit-ready.
            </Typography>
          </Box>
          <Grid container spacing={2.25}>
            {complianceCards.map(c => (
              <Grid item xs={12} sm={6} md={4} key={c.title}>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    borderRadius: 3,
                    border: `1px solid ${border}`,
                    p: '26px 22px',
                    height: '100%',
                    transition: 'box-shadow 0.2s',
                    '&:hover': { boxShadow: shadowMd },
                  }}
                >
                  <Typography sx={{ fontSize: 26, mb: 1.5, display: 'block' }}>{c.icon}</Typography>
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#0D0C2B',
                      mb: 1,
                    }}
                  >
                    {c.title}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: textBody, lineHeight: 1.6 }}>
                    {c.desc}
                  </Typography>
                  <Box
                    sx={{
                      display: 'inline-block',
                      mt: 1.5,
                      fontSize: 11,
                      fontWeight: 700,
                      fontFamily: 'Raleway, sans-serif',
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      px: 1.25,
                      py: 0.375,
                      borderRadius: 50,
                      bgcolor: 'rgba(20,18,78,0.07)',
                      color: navy,
                    }}
                  >
                    {c.badge}
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── PRICING ──────────────────────────────────────────────────────── */}
      <Box component='section' id='pricing' sx={{ py: 12 }}>
        <Container maxWidth='lg'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>Transparent Pricing</Typography>
            <Typography sx={sectionTitle}>
              Simple Plans,{' '}
              <Box component='span' sx={{ color: blue }}>
                No Surprises
              </Box>
            </Typography>
            <Typography sx={{ ...sectionSub, mx: 'auto' }}>
              Choose a subscription that fits your session volume, or pay per session. No hidden
              fees, no onboarding contracts — ever.
            </Typography>
          </Box>
          <Grid container spacing={2.75} alignItems='stretch'>
            {pricingPlans.map(plan => (
              <Grid item xs={12} md={4} key={plan.name}>
                <Box
                  sx={{
                    borderRadius: 4,
                    border: plan.featured ? 'none' : `1px solid ${border}`,
                    p: '34px 30px',
                    bgcolor: plan.featured ? navy : offWhite,
                    boxShadow: plan.featured ? shadowLg : 'none',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    '&:hover': { boxShadow: shadowMd, transform: 'translateY(-4px)' },
                  }}
                >
                  {plan.popular && (
                    <Box
                      sx={{
                        display: 'inline-block',
                        fontFamily: 'Raleway, sans-serif',
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 50,
                        mb: 2.25,
                        bgcolor: 'rgba(195,163,255,0.2)',
                        color: lavender,
                      }}
                    >
                      Most Popular
                    </Box>
                  )}
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 19,
                      fontWeight: 800,
                      mb: 0.75,
                      color: plan.featured ? '#fff' : '#0D0C2B',
                    }}
                  >
                    {plan.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 14,
                      mb: 2.75,
                      color: plan.featured ? 'rgba(255,255,255,0.55)' : textBody,
                    }}
                  >
                    {plan.desc}
                  </Typography>
                  <Box mb={3.25}>
                    <Box
                      component='span'
                      sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: 36,
                        fontWeight: 800,
                        color: plan.featured ? '#fff' : '#0D0C2B',
                      }}
                    >
                      {plan.amount}
                    </Box>
                    <Box
                      component='span'
                      sx={{
                        fontSize: 14,
                        color: plan.featured ? 'rgba(255,255,255,0.50)' : textMuted,
                      }}
                    >
                      {' '}
                      {plan.period}
                    </Box>
                  </Box>
                  <Stack
                    component='ul'
                    spacing={1.5}
                    sx={{ listStyle: 'none', p: 0, mb: 3.5, flex: 1 }}
                  >
                    {plan.features.map(f => (
                      <Stack
                        component='li'
                        key={f}
                        direction='row'
                        spacing={1.25}
                        alignItems='flex-start'
                        sx={{
                          fontSize: 14,
                          color: plan.featured ? 'rgba(255,255,255,0.82)' : textBody,
                        }}
                      >
                        <Box
                          component='span'
                          sx={{
                            color: plan.featured ? lavender : blue,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          ✓
                        </Box>
                        {f}
                      </Stack>
                    ))}
                  </Stack>
                  <MuiLink component={NextLink} href={plan.href} underline='none'>
                    <Button
                      fullWidth
                      variant={plan.featured ? 'contained' : 'outlined'}
                      sx={{
                        ...pillBtn,
                        ...(plan.featured
                          ? { bgcolor: lavender, color: navy, '&:hover': { bgcolor: '#d4b8ff' } }
                          : {
                              borderColor: navy,
                              color: navy,
                              '&:hover': { bgcolor: navy, color: '#fff' },
                            }),
                      }}
                    >
                      {plan.cta}
                    </Button>
                  </MuiLink>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── APP DOWNLOAD ─────────────────────────────────────────────────── */}
      <Box component='section' id='app-download' sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth='lg'>
          <Grid container spacing={6} alignItems='center'>
            <Grid item xs={12} md={7}>
              <Typography sx={sectionLabel}>Available on All Platforms</Typography>
              <Typography sx={sectionTitle}>
                Speakwide in Your{' '}
                <Box component='span' sx={{ color: blue }}>
                  Pocket
                </Box>
              </Typography>
              <Typography sx={{ ...sectionSub, mb: 4 }}>
                Access certified interpreters from anywhere — your desktop, phone, or tablet.
                Speakwide is available on iOS, Android, and web so you're never without language
                support when it matters most.
              </Typography>
              <Stack direction='row' spacing={1.5} flexWrap='wrap' mb={2.5}>
                {[
                  {
                    label: 'App Store',
                    sub: 'Download on the',
                    href: 'https://apps.apple.com/us/app/speakwide-client/id6756369423',
                  },
                  {
                    label: 'Google Play',
                    sub: 'Get it on',
                    href: 'https://play.google.com/store/apps/details?id=com.speakwideuser',
                  },
                  { label: 'Web Browser', sub: 'Use on', href: 'https://speakwide.com' },
                ].map(badge => (
                  <MuiLink
                    key={badge.label}
                    href={badge.href}
                    target='_blank'
                    rel='noopener'
                    underline='none'
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        bgcolor: badge.label === 'Web Browser' ? 'transparent' : navy,
                        borderRadius: 2,
                        px: { xs: 1.75, sm: 2.25 },
                        py: 1.25,
                        border: `1.5px solid ${
                          badge.label === 'Web Browser' ? navy : 'rgba(255,255,255,0.15)'
                        }`,
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        width: { xs: '100%', sm: 'auto' },
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: shadowMd,
                          bgcolor: badge.label === 'Web Browser' ? navy : navyMid,
                        },
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            fontSize: 10,
                            color:
                              badge.label === 'Web Browser'
                                ? 'rgba(20,18,78,0.60)'
                                : 'rgba(255,255,255,0.60)',
                            display: 'block',
                            '.MuiLink-root:hover &': {
                              color: 'rgba(255,255,255,0.65)',
                            },
                          }}
                        >
                          {badge.sub}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: 16,
                            fontWeight: 700,
                            color: badge.label === 'Web Browser' ? navy : '#fff',
                            '.MuiLink-root:hover &': {
                              color: '#fff',
                            },
                          }}
                        >
                          {badge.label}
                        </Typography>
                      </Box>
                    </Box>
                  </MuiLink>
                ))}
              </Stack>
              <Typography sx={{ fontSize: 13, color: textMuted }}>
                Available on iPhone, iPad, Android phones &amp; tablets, and any web browser — no
                download required for web access.
              </Typography>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box textAlign='center'>
                <Stack
                  spacing={2.25}
                  alignItems='center'
                  sx={{
                    width: '100%',
                  }}
                >
                  <Box
                    sx={{
                      display: 'inline-block',
                      bgcolor: '#fff',
                      borderRadius: 4,
                      p: 3,
                      boxShadow: shadowMd,
                      border: `1px solid ${border}`,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: 'Raleway, sans-serif',
                        fontSize: 11,
                        fontWeight: 700,
                        color: textMuted,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        mb: 1.75,
                      }}
                    >
                      Scan to Visit
                    </Typography>
                    <MuiLink href='/about' target='_blank' rel='noopener'>
                      <Box
                        component='img'
                        src='/assets/images/Speakwide_QR_code.png'
                        alt='Scan QR code to visit Speakwide.com/about'
                        sx={{
                          width: 160,
                          height: 160,
                          display: 'block',
                          mx: 'auto',
                          borderRadius: 1,
                        }}
                      />
                    </MuiLink>
                    <Typography
                      sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: 13,
                        fontWeight: 700,
                        color: navy,
                        mt: 1.75,
                      }}
                    >
                      speakwide.com/about
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: textMuted, mt: 0.5 }}>
                      Points to the Speakwide landing page
                    </Typography>
                  </Box>
                  <Stack
                    direction='row'
                    spacing={{ xs: 1.5, sm: 2 }}
                    justifyContent='center'
                    flexWrap='wrap'
                  >
                    {['iOS', 'Android', 'Web'].map(platform => (
                      <Stack
                        key={platform}
                        spacing={0.625}
                        alignItems='center'
                        sx={{
                          fontFamily: 'Raleway, sans-serif',
                          fontSize: 11,
                          fontWeight: 600,
                          color: textMuted,
                        }}
                      >
                        <Box sx={{ fontSize: 22, lineHeight: 1 }}>
                          {platform === 'iOS' ? '' : platform === 'Android' ? '🤖' : '🌐'}
                        </Box>
                        <Box component='span'>{platform}</Box>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── SUBSCRIBE CTA ────────────────────────────────────────────────── */}
      <Box
        component='section'
        id='subscribe'
        sx={{
          background: `linear-gradient(135deg,${navy} 0%,${navyMid} 100%)`,
          py: { xs: 8, md: 11 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 800,
            height: 800,
            borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(195,163,255,0.08) 0%,transparent 65%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth='sm' sx={{ position: 'relative', zIndex: 1 }}>
          <Typography sx={{ ...sectionLabel, color: lavender }}>Get Started Today</Typography>
          <Typography
            sx={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: { xs: 28, md: 42 },
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-1px',
              lineHeight: 1.1,
              mb: 2,
            }}
          >
            Ready to{' '}
            <Box component='span' sx={{ color: lavender }}>
              Break Language Barriers?
            </Box>
          </Typography>
          <Typography
            sx={{ fontSize: 17, color: 'rgba(255,255,255,0.70)', lineHeight: 1.7, mb: 4 }}
          >
            Subscribe for early access and platform updates — or create your profile right now and
            get instant access to certified professional interpreters.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} mb={2}>
            <InputBase
              placeholder='Enter your work email address'
              sx={{
                flex: 1,
                bgcolor: 'rgba(255,255,255,0.10)',
                borderRadius: 50,
                px: 2.5,
                py: 1.25,
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
                fontSize: 15,
                '&::placeholder': { color: 'rgba(255,255,255,0.45)' },
              }}
            />
            <Button
              sx={{
                ...pillBtn,
                bgcolor: lavender,
                color: navy,
                whiteSpace: 'nowrap',
                '&:hover': { bgcolor: '#d4b8ff' },
              }}
            >
              Subscribe for Updates
            </Button>
          </Stack>
          <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', mb: 3 }}>
            No spam. Early access, compliance resources, and platform news only.
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.40)', mb: 2 }}>
            — or create your profile now —
          </Typography>
          <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
            <Button
              variant='outlined'
              sx={{
                ...pillBtn,
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.40)',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.10)',
                  borderColor: 'rgba(255,255,255,0.6)',
                },
              }}
            >
              Create Your Profile at Speakwide.com →
            </Button>
          </MuiLink>
        </Container>
      </Box>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <Box component='section' sx={{ py: 12 }}>
        <Container maxWidth='lg'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>What People Are Saying</Typography>
            <Typography sx={sectionTitle}>
              Trusted by{' '}
              <Box component='span' sx={{ color: blue }}>
                Businesses &amp; Interpreters
              </Box>
            </Typography>
          </Box>
          <Grid container spacing={2.75}>
            {testimonials.map(t => (
              <Grid item xs={12} md={4} key={t.initials}>
                <Box
                  sx={{
                    bgcolor: offWhite,
                    borderRadius: 3,
                    border: `1px solid ${border}`,
                    p: '30px 26px',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography sx={{ color: '#f59e0b', fontSize: 18, mb: 1.5 }}>★★★★★</Typography>
                  <Typography
                    sx={{
                      fontSize: 14,
                      color: textBody,
                      lineHeight: 1.7,
                      flex: 1,
                      mb: 2.5,
                      fontStyle: 'italic',
                    }}
                  >
                    "{t.quote}"
                  </Typography>
                  <Stack direction='row' spacing={1.5} alignItems='center'>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        background: t.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#fff',
                        flexShrink: 0,
                      }}
                    >
                      {t.initials}
                    </Box>
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: 'Poppins, sans-serif',
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#0D0C2B',
                        }}
                      >
                        {t.name}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: textMuted }}>{t.role}</Typography>
                    </Box>
                  </Stack>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <Box component='section' id='faq' sx={{ bgcolor: offWhite, py: 12 }}>
        <Container maxWidth='md'>
          <Box textAlign='center' mb={6.75}>
            <Typography sx={sectionLabel}>FAQ</Typography>
            <Typography sx={sectionTitle}>
              Common{' '}
              <Box component='span' sx={{ color: blue }}>
                Questions
              </Box>
            </Typography>
          </Box>
          <Grid container spacing={2.5}>
            {faqs.map(faq => (
              <Grid item xs={12} sm={6} key={faq.q}>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    borderRadius: 3,
                    border: `1px solid ${border}`,
                    p: '22px 24px',
                    height: '100%',
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#0D0C2B',
                      mb: 1.25,
                    }}
                  >
                    {faq.q}
                  </Typography>
                  <Typography sx={{ fontSize: 14, color: textBody, lineHeight: 1.65 }}>
                    {faq.a}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <Box
        component='footer'
        sx={{
          bgcolor: navy,
          color: 'rgba(255,255,255,0.70)',
          pt: 8,
          pb: 4,
        }}
      >
        <Container maxWidth='lg'>
          <Grid container spacing={4} mb={6}>
            {/* Brand col */}
            <Grid item xs={12} md={4}>
              <Box
                component='img'
                src='/assets/images/logo-transparent.png'
                alt='Speakwide'
                sx={{ height: 36, mb: 2 }}
              />
              <Typography sx={{ fontSize: 14, lineHeight: 1.7, mb: 2, maxWidth: 300 }}>
                Transforming language services through technology. Certified interpreters on demand
                for legal, medical, and business needs.
              </Typography>
              <Typography sx={{ fontSize: 14, mb: 0.75 }}>
                📞{' '}
                <MuiLink
                  href='tel:3053308071'
                  sx={{ color: 'inherit', '&:hover': { color: lavender } }}
                >
                  305-330-8071
                </MuiLink>
              </Typography>
              <Typography sx={{ fontSize: 14, mb: 2.5 }}>
                🌐{' '}
                <MuiLink
                  href='https://speakwide.com'
                  sx={{ color: 'inherit', '&:hover': { color: lavender } }}
                >
                  Speakwide.com
                </MuiLink>
              </Typography>
              <Stack direction='row' spacing={1}>
                {['in', '𝕏', 'f', 'ig'].map(s => (
                  <Box
                    key={s}
                    component='a'
                    href='#'
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: '1px solid rgba(255,255,255,0.20)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      color: 'rgba(255,255,255,0.65)',
                      textDecoration: 'none',
                      transition: 'border-color 0.2s, color 0.2s',
                      '&:hover': { borderColor: lavender, color: lavender },
                    }}
                  >
                    {s}
                  </Box>
                ))}
              </Stack>
            </Grid>

            {/* Link cols */}
            {[
              { title: 'Platform', links: footerPlatform },
              { title: 'Industries', links: footerIndustries },
              { title: 'Company', links: footerCompany },
            ].map(col => (
              <Grid item xs={6} sm={4} md={8 / 3} key={col.title}>
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#fff',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    mb: 2,
                  }}
                >
                  {col.title}
                </Typography>
                <Stack spacing={1.25}>
                  {col.links.map(l => (
                    <MuiLink
                      key={l.label}
                      component={l.href.startsWith('/') ? NextLink : 'a'}
                      href={l.href}
                      underline='none'
                      sx={{
                        fontSize: 14,
                        color: 'rgba(255,255,255,0.60)',
                        '&:hover': { color: '#fff' },
                        transition: 'color 0.2s',
                      }}
                    >
                      {l.label}
                    </MuiLink>
                  ))}
                </Stack>
              </Grid>
            ))}
          </Grid>

          <Box
            sx={{
              borderTop: '1px solid rgba(255,255,255,0.10)',
              pt: 3,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 1.5,
            }}
          >
            <Typography sx={{ fontSize: 13 }}>
              © {new Date().getFullYear()} Speakwide, LLC. All rights reserved. · Speakwide.com ·
              305-330-8071
            </Typography>
            <Stack direction='row' spacing={2.5}>
              {[
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms of Service', href: '/terms' },
                { label: 'HIPAA Notice', href: '#' },
              ].map(link => (
                <MuiLink
                  component={NextLink}
                  key={link.label}
                  href={link.href}
                  underline='hover'
                  sx={{
                    fontSize: 13,
                    color: 'rgba(255,255,255,0.55)',
                    '&:hover': { color: '#fff' },
                  }}
                >
                  {link.label}
                </MuiLink>
              ))}
            </Stack>
          </Box>
        </Container>
      </Box>
    </Wrapper>
  );
}

export default LandingPage;
