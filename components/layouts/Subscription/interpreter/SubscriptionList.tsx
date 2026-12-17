import { useInterpreterData } from '@/hooks/react-query/useVisitor';
import { isSubscriptionActiveOrTrial } from '@/lib/functions/_helpers.lib';
import { subscriptionListInterpreterApi } from '@/api/functions/subscription';
import PricingCard from '@/components/PricingCard/PricingCard';
import SectionHeading from '@/components/SectionHeading/SectionHeading';
import { queryKeys } from '@/config/constants';
import { ISubscriptionPlanInter } from '@/typescript/interface/subscription.interface';
import DoubleArrow from '@/ui/Icons/DoubleArrow';
import { Box, Button, Container, Grid2, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';

interface IProps {
  handelSessionModal: () => void;
}

interface IPricingFeature {
  name: string;
  status: boolean;
}

interface IPricingPlanContent {
  name: string;
  trial: string;
  isFree?: boolean;
  price: string;
  priceDetails: string;
  plansFeature: IPricingFeature[];
  id: string;
}

export function transformPlans(plans: ISubscriptionPlanInter[]): IPricingPlanContent[] {
  return plans.map(plan => {
    const isFree = plan.price === 0;

    const sessionCountText =
      plan?.plans?.isUnlimitedSession || plan?.plans?.no_of_sessions === 0
        ? 'Sessions: Unlimited'
        : `Sessions: ${plan?.plans?.no_of_sessions}`;

    const payFreq = plan?.plans?.pay_frequency?.interval || 'Monthly';

    const features: IPricingFeature[] = [
      {
        name: sessionCountText,
        status: true,
      },
      {
        name: `Pay Frequency: ${payFreq}`,
        status: true,
      },
      {
        name: 'Audio',
        status: Boolean(plan?.plans?.audio),
      },
      {
        name: 'Video',
        status: Boolean(plan?.plans?.video),
      },
      {
        name: 'Priority Response',
        status: !!plan?.plans?.priority_response,
      },
      {
        name: '24/7 Support',
        status: !!plan?.plans?.allday_support,
      },
    ];

    return {
      name: plan.title.replace('Monthly Plan', '').trim(),
      trial:
        plan.free_trial_in_days && plan.free_trial_in_days > 0
          ? `${plan.free_trial_in_days} days`
          : '',
      isFree: isFree ? true : undefined,
      price: isFree ? '$0' : `$${plan.price}`,
      priceDetails: isFree ? '' : '/month',
      plansFeature: features,
      id: plan._id,
    };
  });
}

function SubscriptionInterpreterList({ handelSessionModal }: IProps) {
  const router = useRouter();
  const { interpreterData } = useInterpreterData();
  const subscriptionQuery = useQuery({
    queryKey: queryKeys.interpreterSubscriptionList,
    queryFn: subscriptionListInterpreterApi,
  });

  const subscriptionPlanData = subscriptionQuery.data?.data || [];

  const data = transformPlans(subscriptionPlanData);

  const subDetails = interpreterData?.subscriptionDetails;
  const isSubActive = isSubscriptionActiveOrTrial(subDetails);
  const activePlanId = subDetails?.planDetails?._id || subDetails?._id;
  const activePlanTitle = subDetails?.planDetails?.title;

  return (
    <Container fixed>
      <Box className='subscribePlanheading'>
        <Grid2 container rowSpacing={3} columnSpacing={3} className='subscribePlanrow'>
          <Grid2 size={{ xs: 12, lg: 8 }} className='subscribePlanrowLf'>
            <SectionHeading>
              <Typography variant='h1' className='mainHead'>
                <Typography variant='caption'>Subscription</Typography> Plans
              </Typography>
              <Typography variant='body1' className='desc-content'>
                Everything you need to grow and earn as a professional interpreter. Choose the plan
                that works best for you.
              </Typography>
            </SectionHeading>
          </Grid2>
          <Grid2 size={{ xs: 12, lg: 4 }} className='subscribePlanrowRt'>
            <Button className='seasonRatebtn' onClick={handelSessionModal}>
              View Session Rates{' '}
              <i className='icon'>
                <DoubleArrow />
              </i>
            </Button>
          </Grid2>
        </Grid2>
      </Box>

      <Box className='subscribePlanDetails'>
        <Grid2 container rowSpacing={2.8} columnSpacing={3} justifyContent='center'>
          {data.map((item, index) => {
            const isSubscribed = Boolean(
              isSubActive &&
              (activePlanId === item.id ||
                (activePlanTitle &&
                  activePlanTitle.toLowerCase().includes(item.name.toLowerCase())))
            );

            return (
              <Grid2 size={{ xs: 12, lg: 4, md: 6 }} key={index}>
                <PricingCard
                  {...item}
                  type='interpreter'
                  isSubscribed={isSubscribed}
                  handleSubscribeClick={() => {
                    router.push(`/interpreter/payment/payment-method/?plan=${item.id}`);
                  }}
                />
              </Grid2>
            );
          })}
        </Grid2>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', my: 7 }}>
        <Typography
          sx={{ cursor: 'pointer', zIndex: 500 }}
          onClick={() => window.open('/subscription-tc/', '_blank', 'noopener,noreferrer')}
        >
          Terms & Conditions
        </Typography>
      </Box>
    </Container>
  );
}

export default SubscriptionInterpreterList;
