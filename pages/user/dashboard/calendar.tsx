import CalenderUI from '@/components/CalenderUI/CalenderUI';
import { useUserData } from '@/hooks/react-query/useVisitor';
import DashboardWrapper from '@/layout/DashboardWrapper/DashboardWrapper';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

function Calendar() {
  const { userData } = useUserData();
  const router = useRouter();

  useEffect(() => {
    if (userData?.isEnterpriseUser) {
      router.replace('/user/dashboard/request-session');
    }
  }, [userData?.isEnterpriseUser, router]);

  if (userData?.isEnterpriseUser) {
    return null;
  }

  return (
    <DashboardWrapper
      sx={{
        '.wrapper_rgt': {
          '.dashboard_body': {
            padding: { lg: '0px 35px 0px 0px' },
          },
        },
      }}
    >
      <CalenderUI />
    </DashboardWrapper>
  );
}

export default Calendar;
