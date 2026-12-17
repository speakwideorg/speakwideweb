import AuthWrapper from '@/components/AuthWrapper/AuthWrapper';
import SignupAsUserTab from '@/components/AuthWrapper/SignupAsUserTab';
import SignupInterpreterTab from '@/components/AuthWrapper/SignupInterpreterTab';
import CommonTabs from '@/components/CommonTabs/CommonTabs';
import { ITabData } from '@/typescript/interface/commonall.interface';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const tabsData: ITabData[] = [
  {
    label: 'Signup as Organization',
    content: <SignupAsUserTab />,
  },
  {
    label: 'Signup as Interpreter',
    content: <SignupInterpreterTab />,
  },
];

export default function Signup() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);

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
    const sharingId = router.query.sharingId;

    if (sharingId) {
      setActiveTab(0);
      return;
    }

    if (typeof type === 'string') {
      const lowerType = type.toLowerCase();
      if (lowerType === 'organization' || lowerType === 'user' || lowerType === 'client') {
        setActiveTab(0);
      } else if (lowerType === 'interpreter') {
        setActiveTab(1);
      }
    }
  }, [router.isReady, router.query.type, router.query.sharingId]);

  return (
    <>
      <AuthWrapper
        headerRight
        authText='Already have an account?'
        buttonText='Login'
        pageLink={`/auth/login?type=${activeTab === 0 ? 'client' : 'interpreter'}`}
        headingSpan='Set Up'
        mainHeding='Your Profile'
        subText='Create account by entering personal details.'
      >
        <CommonTabs
          tabs={tabsData}
          className='auth-tabs'
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </AuthWrapper>
    </>
  );
}
