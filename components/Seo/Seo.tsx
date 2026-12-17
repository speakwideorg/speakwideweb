import { NextSeo, NextSeoProps } from 'next-seo';

interface ISeoProps extends NextSeoProps {
  title: string;
  canonical: string;
  description: string;
  url: string;
  siteName?: string;
  noindex?: boolean;
  image: string;
}

const Seo = ({
  title,
  canonical,
  description,
  url,
  siteName,
  noindex = false,
  image,
  ...rest
}: ISeoProps) => {
  return (
    <NextSeo
      title={title}
      description={description}
      canonical={canonical}
      noindex={noindex}
      openGraph={{
        url,
        title,
        description,
        images: [{ url: image }],
        siteName,
      }}
      {...rest}
    />
  );
};

export default Seo;
