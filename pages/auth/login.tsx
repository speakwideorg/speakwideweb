import AuthWrapper from '@/components/AuthWrapper/AuthWrapper';
import CommonTabs from '@/components/CommonTabs/CommonTabs';
import LoginInterpreter from '@/components/layouts/authentication/interpreter/loginInterpreter';
import LoginUser from '@/components/layouts/authentication/user/loginUser';
import { ITabData } from '@/typescript/interface/commonall.interface';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const tabsData: ITabData[] = [
  {
    label: 'Login as Organization',
    content: <LoginUser />,
  },
  {
    label: 'Login as Interpreter',
    content: <LoginInterpreter />,
  },
];

export default function Login() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(1);
  const subTextValues = [
    'Login to your account to find an interpreter', // Tab 0
    'Login to your account to enjoy.', // Tab 1
  ];

  const handleTabChange = (index: number) => {
    setActiveTab(index);
    if (typeof window !== 'undefined') {
      const typeValue = index === 0 ? 'organization' : 'interpreter';
      const url = new URL(window.location.href);
      url.searchParams.set('type', typeValue);
      window.history.replaceState({}, '', url.toString());
    }
  };

  useEffect(() => {
    if (!router.isReady) return;
    const type = router.query.type;
    if (typeof type === 'string') {
      const lowerType = type.toLowerCase();
      if (lowerType === 'client' || lowerType === 'user' || lowerType === 'organization') {
        setActiveTab(0);
      } else if (lowerType === 'interpreter') {
        setActiveTab(1);
      }
    }
  }, [router.isReady, router.query.type]);

  return (
    <AuthWrapper
      headerRight
      authText="Don't have an account?"
      buttonText='Sign Up'
      pageLink={`/auth/sign-up?type=${activeTab === 0 ? 'organization' : 'interpreter'}`}
      headingSpan='Hello,'
      mainHeding='Welcome Back!'
      subText={subTextValues[activeTab]}
    >
      <CommonTabs
        tabs={tabsData}
        className='auth-tabs'
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
    </AuthWrapper>
  );
}
