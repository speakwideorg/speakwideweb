import Seo from '@/components/Seo/Seo';
import useOnlineStatus from '@/hooks/utils/useDetectOnline';
import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import React from 'react';
import Header from '../Header/Header';

interface IWrapperProps {
  children: React.ReactNode;
  isFixedHeader?: boolean;
  hideHeader?: boolean;
  title?: string;
  description?: string;
  canonical?: string;
  url?: string;
  image?: string;
  noindex?: boolean;
}

const Wrapper = (props: IWrapperProps) => {
  const { children, title, description, canonical, url, image, noindex } = props;

  const [open, setOpen] = React.useState(false);
  const handleClose = () => {
    setOpen(false);
  };

  useOnlineStatus();

  return (
    <>
      {title && (
        <Seo
          title={title}
          canonical={canonical ?? ''}
          description={description ?? ''}
          url={url ?? ''}
          image={image ?? ''}
          noindex={noindex}
        />
      )}
      {!props.hideHeader && <Header fixedHeader={props.isFixedHeader} />}

      <Box className='body_content'>{children}</Box>

      {/* <Footer /> */}

      <Backdrop
        sx={{
          zIndex: theme => theme.zIndex.drawer + 1,
        }}
        open={open}
        onClick={handleClose}
      >
        <CircularProgress color='inherit' />
      </Backdrop>
    </>
  );
};

export default Wrapper;
