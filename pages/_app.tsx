import EventListeners from '@/components/EventListener/EventListener';
import NotificationProvider from '@/components/layouts/NotificationProvider';
import { trackConversionClicks } from '@/lib/analytics';
import { checkWindow } from '@/lib/functions/_helpers.lib';
import MuiThemeProvider from '@/mui-theme/MuiThemeProvider';
import { persistor, store } from '@/redux-toolkit/store/store';
import '@/styles/global.scss';
import '@/styles/speakwide.scss';

import { AppCacheProvider } from '@mui/material-nextjs/v13-pagesRouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import React from 'react';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

/**
 * It suppresses the useLayoutEffect warning when running in SSR mode
 */
function fixSSRLayout() {
  // suppress useLayoutEffect (and its warnings) when not running in a browser
  // hence when running in SSR mode
  if (!checkWindow()) {
    React.useLayoutEffect = () => {
      // console.log("layout effect")
    };
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: 0,
    },
  },
});

export interface ICustomAppProps extends AppProps {
  pageProps: object;
}

function SafePersistGate({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <>{children}</>;
  }

  return (
    <PersistGate loading={null} persistor={persistor}>
      {children}
    </PersistGate>
  );
}

export default function CustomApp(props: ICustomAppProps) {
  const { Component, pageProps } = props;
  fixSSRLayout();

  React.useEffect(() => trackConversionClicks(), []);

  // if (process.env.NEXT_APP_ENV === 'development') {
  //   setupLocatorUI();
  // }

  return (
    <>
      <Head>
        <meta
          name='viewport'
          content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
        />
      </Head>
      <AppCacheProvider {...props}>
        <Provider store={store}>
          <SafePersistGate>
            <QueryClientProvider client={queryClient}>
              <MuiThemeProvider>
                <Toaster
                  position='top-center'
                  reverseOrder={false}
                  gutter={8}
                  containerClassName=''
                  containerStyle={{}}
                  toastOptions={{
                    duration: 5000,
                  }}
                />

                <EventListeners />
                <NotificationProvider>
                  <Component {...pageProps} />
                </NotificationProvider>
              </MuiThemeProvider>
            </QueryClientProvider>
          </SafePersistGate>
        </Provider>
      </AppCacheProvider>
    </>
  );
}
