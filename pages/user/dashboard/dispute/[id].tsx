import { disputeDetailClientApi } from '@/api/functions/dispute.api';
import DisputDetails from '@/components/DashboardOther/DisputCommon/DisputDetails';
import { useUserData } from '@/hooks/react-query/useVisitor';
import DashboardWrapper from '@/layout/DashboardWrapper/DashboardWrapper';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function Details() {
  const { userData } = useUserData();
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (userData?.isEnterpriseUser) {
      router.replace('/user/dashboard/request-session');
    }
  }, [userData?.isEnterpriseUser, router]);

  const disputeDetailQuery = useQuery({
    queryKey: ['dispute-detail'],
    queryFn: () => disputeDetailClientApi(id as string),
    enabled: typeof id === 'string' && !userData?.isEnterpriseUser,
  });

  if (userData?.isEnterpriseUser) {
    return null;
  }

  const data = disputeDetailQuery.data?.data;

  return (
    <DashboardWrapper>
      <DisputDetails disputeDataClient={data} />
    </DashboardWrapper>
  );
}
