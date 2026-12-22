import Seo from '@/components/Seo/Seo';
import { siteUrl } from '@/config/constants';
import { IArticleSummary, listArticleSummaries } from '@/lib/githubArticles';
import { GetStaticProps } from 'next';
import SpeakwideLanding from '../components/SpeakwideLanding';

interface IHomePageProps {
  articles: IArticleSummary[];
}

export default function HomePage({ articles }: IHomePageProps) {
  return (
    <>
      <Seo
        title='Speakwide | On-Demand Interpreters for Legal, Medical & Business'
        description='Request video remote, over-the-phone, and on-site interpreters for legal, medical, and business settings. Pay as you go or subscribe.'
        canonical={`${siteUrl}/`}
        url={`${siteUrl}/`}
        siteName='Speakwide'
        image={`${siteUrl}/compliance.png`}
      />
      <SpeakwideLanding articles={articles} />
    </>
  );
}

// Rebuilt in the background at most every 10 minutes, so the latest articles
// appear in the page's HTML (visible to search engines) without a GitHub call
// on every visit.
export const getStaticProps: GetStaticProps<IHomePageProps> = async () => {
  const articles = (await listArticleSummaries()).slice(0, 3);
  return { props: { articles }, revalidate: 600 };
};
