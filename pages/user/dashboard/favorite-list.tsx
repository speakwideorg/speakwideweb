import FavoriteListMain from '@/components/DashboardOther/FavoriteListMain';
import { useUserData } from '@/hooks/react-query/useVisitor';
import DashboardWrapper from '@/layout/DashboardWrapper/DashboardWrapper';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

const FavoriteList = () => {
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
    <DashboardWrapper isReqSession smallPadding>
      <FavoriteListMain />
    </DashboardWrapper>
  );
};

export default FavoriteList;
