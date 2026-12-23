import { areaOfInterestApi, langListApi, sessionPricingApi } from '@/api/functions/cms.api';
import { requestSessionApi, requestSsoSessionApi } from '@/api/functions/session.api';
import { queryKeys } from '@/config/constants';
import { useUserData } from '@/hooks/react-query/useVisitor';
import { formatHourlyRate, platformFeeNote, toClientHourlyRate } from '@/lib/functions/pricing.lib';
import {
  industryFrom,
  languageFrom,
  serviceTypeFrom,
  stageInterpreterRequest,
  trackEvent,
} from '@/lib/analytics';
import { RequestSessionModalContentWrap } from '@/styles/StyledComponents/RequestSessionModalContentWrap';
import CommonAutocomplete from '@/ui/CommonAutoComplete/CommonAutoComplete';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';
import CustomSelect from '@/ui/CustomSelect/CustomSelect';
import CheckBoxEmptyIcon from '@/ui/Icons/CheckBoxEmptyIcon';
import CheckedIconCheckBox from '@/ui/Icons/CheckedIconCheckBox';
import DirectionIcon from '@/ui/Icons/DirectionIcon';
import InfoIcon from '@/ui/Icons/InfoIcon';
import WarningIcon from '@/ui/Icons/WarningIcon';
import MuiModalWrapper from '@/ui/Modal/MuiModalWrapper';
import { showWarnToast } from '@/ui/Toast/ToastUtils';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid2,
  InputLabel,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import { DatePicker, LocalizationProvider, TimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useMutation, useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { Controller, FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as yup from 'yup';
import { InferType } from 'yup';
import ButtonCommon from '../layouts/common/ButtonCommon';
import LocationPicker from '../Map/LocationPicker';

interface IRequestSessionModalContentProps {
  handleClose: () => void;
  BottomButtonText?: string;
  selectedLang?: {
    lang1: { value: string; label: string };
    lang2: { value: string; label: string };
  };
  paymentMethodId?: string;
  paymentMethodType?: 'card' | 'bank';
  isEnterpriseUser?: boolean;
  isInvoicedUser?: boolean;
  savedFormData?: FieldValues;
  onFormChange?: (data: FieldValues) => void;
  onRequestSuccess?: () => void;
  getPaymentData?: ({
    clientSecret,
    paymentIntentId,
    amount,
    platform_fee_amount,
    price,
    before_price,
  }: {
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    platform_fee_amount: number;
    price?: number;
    before_price?: number;
  }) => void;
}

let pricingPlanList: { value: string; label: string; pricing: number }[] = [];

// Define validation schema first
const validationSchema = yup.object({
  lang1: yup
    .object({
      value: yup.string().required(),
      label: yup.string().required(),
    })
    .required('Please select first language'),
  lang2: yup
    .object({
      value: yup.string().required(),
      label: yup.string().required(),
    })
    .required('Please select second language'),
  interpreterType: yup.string().required('Please select interpreter type'),
  sessionType: yup.string().required('Please select session type'),
  sessionFormat: yup.string().required('Please select session format'),
  sessionLocation: yup
    .string()
    .default('')
    .when('sessionFormat', {
      is: (val: string) => {
        const selectedSession = pricingPlanList.find(item => item.value === val);
        const isOnsite = selectedSession?.label?.toLowerCase()?.includes('site');
        return isOnsite;
      },
      then: schema => schema.required('Please select a location'),
      otherwise: schema => schema.notRequired(),
    }),
  sessionDate: yup
    .date()
    .nullable()
    .test('is-date-req', 'Please select session date', function (value) {
      const { isEnterprise } = this.options.context || {};
      if (isEnterprise) return true;
      return Boolean(value);
    }),
  startTime: yup
    .date()
    .nullable()
    .test('is-start-req', 'Please select start time', function (value) {
      const { isEnterprise } = this.options.context || {};
      if (isEnterprise) return true;
      return Boolean(value);
    }),
  endTime: yup.date().nullable().optional(),
  preferredGender: yup.string().default(''),
  sessionDetails: yup
    .string()
    .test('is-details-required', 'Please enter session details', function (value) {
      const { isEnterprise } = this.options.context || {};
      if (isEnterprise) return true;
      return Boolean(value && value.trim().length > 0);
    }),
  documentTranslation: yup.boolean().default(false),
  uploadedFiles: yup.array().of(yup.mixed<File>()).notRequired(),
  acceptTerms: yup
    .boolean()
    .test('is-terms-required', 'You must accept the terms of use', function (value) {
      const { isEnterprise } = this.options.context || {};
      if (isEnterprise) return true;
      return value === true;
    }),
});

type TFormValues = InferType<typeof validationSchema>;

const RequestSessionModalContent = ({
  handleClose,
  BottomButtonText: _BottomButtonText,
  selectedLang,
  paymentMethodId,
  paymentMethodType,
  isEnterpriseUser = false,
  isInvoicedUser = false,
  savedFormData,
  onFormChange,
  onRequestSuccess,
  getPaymentData,
}: IRequestSessionModalContentProps) => {
  const { userData } = useUserData();
  const isInvoiced = isInvoicedUser || userData?.billingMode === 'invoiced';
  const isEnterprise =
    isEnterpriseUser ||
    Boolean(userData?.isEnterpriseUser) ||
    Boolean(userData?.organization?._id) ||
    (typeof window !== 'undefined' && Boolean(localStorage.getItem('SpeakWide-enterprise-user')));
  const isBypassedPayment = isEnterprise || isInvoiced;

  const orgIndustry = userData?.organization?.industry?.toLowerCase() || '';

  const [bankWarningModalOpen, setBankWarningModalOpen] = useState(false);

  const requestSessionMutation = useMutation({
    mutationFn: (body: FormData) =>
      isBypassedPayment ? requestSsoSessionApi(body) : requestSessionApi(body),
    onSuccess: data => {
      const secret = data.data?.clientSecret;
      const analyticsParams = getAnalyticsParams();
      if (!isBypassedPayment && secret) {
        // Counted once payment succeeds (see request-session page)
        stageInterpreterRequest(analyticsParams);
        getPaymentData?.({
          paymentIntentId: data.data.paymentIntentId ?? '',
          amount: data.data.amount ?? 0,
          clientSecret: secret,
          platform_fee_amount: Number(data.data.platform_fee_amount ?? 0),
          price: data.data.sessionDetails?.price,
          before_price: data.data.before_price,
        });
        toast.success('Session request submitted successfully');
        return;
      }

      trackEvent('interpreter_request_submitted', analyticsParams);
      toast.success('Session request submitted successfully');
      onRequestSuccess?.();
      handleClose();
    },
  });

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<TFormValues>({
    defaultValues: {
      lang1: savedFormData?.lang1 || selectedLang?.lang1,
      lang2: savedFormData?.lang2 || selectedLang?.lang2,
      interpreterType: savedFormData?.interpreterType || (isEnterprise ? 'Qualified' : ''),
      sessionType: savedFormData?.sessionType || '',
      sessionFormat: savedFormData?.sessionFormat || '',
      sessionLocation: savedFormData?.sessionLocation || '',
      sessionDate: savedFormData?.sessionDate
        ? dayjs(savedFormData.sessionDate).toDate()
        : dayjs().toDate(),
      startTime: savedFormData?.startTime
        ? dayjs(savedFormData.startTime).toDate()
        : dayjs().add(2, 'minute').toDate(),
      endTime: savedFormData?.endTime ? dayjs(savedFormData.endTime).toDate() : undefined,
      preferredGender: savedFormData?.preferredGender || (isEnterprise ? 'Male' : ''),
      sessionDetails: savedFormData?.sessionDetails || (isEnterprise ? 'Urgent' : ''),
      documentTranslation: savedFormData?.documentTranslation || false,
      uploadedFiles: savedFormData?.uploadedFiles || [],
      acceptTerms: isEnterprise ? true : savedFormData?.acceptTerms || false,
    },
    resolver: yupResolver(validationSchema, {
      context: { isEnterprise },
    }),
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  useEffect(() => {
    const subscription = watch(values => {
      if (onFormChange) {
        onFormChange(values);
      }
    });
    return () => subscription.unsubscribe();
  }, [onFormChange, watch]);

  useEffect(() => {
    if (selectedLang?.lang1 && getValues('lang1')?.value !== selectedLang.lang1.value) {
      setValue('lang1', selectedLang.lang1, { shouldValidate: true });
    }
    if (selectedLang?.lang2 && getValues('lang2')?.value !== selectedLang.lang2.value) {
      setValue('lang2', selectedLang.lang2, { shouldValidate: true });
    }
  }, [selectedLang?.lang1, selectedLang?.lang2, setValue, getValues]);

  // const isDocumentTranslation = watch('documentTranslation');

  const languageQuery = useQuery({
    queryKey: queryKeys.langList,
    queryFn: langListApi,
  });

  const areaInterestQuery = useQuery({
    queryKey: queryKeys.areaOfExpertise,
    queryFn: areaOfInterestApi,
  });

  const interpreterType = watch('interpreterType');
  const sessionTypeValue = watch('sessionType');
  const isPricingAllowed = Boolean(interpreterType && sessionTypeValue);

  const pricingPlanQuery = useQuery({
    queryKey: queryKeys.pricingPlanList(`${interpreterType}-${sessionTypeValue}`),
    queryFn: () =>
      sessionPricingApi({
        interpreterType: interpreterType as 'Certified' | 'Qualified',
        sessionType: sessionTypeValue,
      }),
    enabled: isPricingAllowed,
  });

  const languages =
    languageQuery.data?.data?.map(item => ({
      value: item._id,
      label: item.language_display_name,
    })) || [];

  const interestList = useMemo(
    () =>
      areaInterestQuery?.data?.data
        ?.filter(
          item =>
            !item.expertise_display_name.toLowerCase().includes('simultaneous') &&
            !item.expertise_display_name.toLowerCase().includes('asl') &&
            !item.expertise_display_name.toLowerCase().includes('sign language')
        )
        ?.map(item => ({
          label: item.expertise_display_name,
          value: item._id,
        })) || [],
    [areaInterestQuery?.data?.data]
  );

  pricingPlanList =
    pricingPlanQuery.data?.data
      ?.filter(item => {
        const title = item.sessionformatDetails.title.toLowerCase();
        if (title.includes('simultaneous')) return false;
        if (
          isEnterprise &&
          (title.includes('onsite') || title.includes('on-site') || title.includes('on site'))
        ) {
          return false;
        }
        return true;
      })
      ?.map(item => ({
        value: item.sessionformatDetails._id,
        label: item.sessionformatDetails.title,
        pricing: item.price,
      })) || [];

  const currentSessionFormat = watch('sessionFormat');
  const selectedSession = pricingPlanList.find(item => item.value === currentSessionFormat);
  const isOnsite = selectedSession?.label?.toLowerCase()?.includes('site');

  const lang1Watch = watch('lang1');
  const lang2Watch = watch('lang2');

  const selectedInterest = interestList.find(
    item => item.value === sessionTypeValue || item.label === sessionTypeValue
  );

  const isAslSelected = Boolean(
    lang1Watch?.label?.toLowerCase().includes('asl') ||
    lang1Watch?.label?.toLowerCase().includes('american sign language') ||
    lang1Watch?.label?.toLowerCase().includes('sign language') ||
    lang2Watch?.label?.toLowerCase().includes('asl') ||
    lang2Watch?.label?.toLowerCase().includes('american sign language') ||
    lang2Watch?.label?.toLowerCase().includes('sign language') ||
    selectedInterest?.label?.toLowerCase().includes('asl') ||
    selectedInterest?.label?.toLowerCase().includes('american sign language') ||
    selectedInterest?.label?.toLowerCase().includes('sign language') ||
    (typeof sessionTypeValue === 'string' &&
      (sessionTypeValue.toLowerCase().includes('asl') ||
        sessionTypeValue.toLowerCase().includes('american sign language') ||
        sessionTypeValue.toLowerCase().includes('sign language')))
  );

  useEffect(() => {
    if (isEnterprise && interestList.length > 0 && !getValues('sessionType')) {
      let targetType = 'Medical';
      if (orgIndustry.includes('legal')) {
        targetType = 'Legal';
      } else if (orgIndustry.includes('general')) {
        targetType = 'General';
      } else if (orgIndustry.includes('health') || orgIndustry.includes('medical')) {
        targetType = 'Medical';
      }

      const matched = interestList.find(item =>
        item.label.toLowerCase().includes(targetType.toLowerCase())
      );
      if (matched) {
        setValue('sessionType', matched.value, { shouldValidate: true });
      } else if (interestList[0]) {
        setValue('sessionType', interestList[0].value, { shouldValidate: true });
      }
    }
  }, [isEnterprise, orgIndustry, interestList, setValue, getValues]);

  useEffect(() => {
    const now = dayjs();
    const nowPlus2 = now.add(2, 'minute');

    if (!getValues('sessionDate')) {
      setValue('sessionDate', now.toDate(), { shouldValidate: true });
    }
    if (!getValues('startTime')) {
      setValue('startTime', nowPlus2.toDate(), { shouldValidate: true });
    }
  }, [setValue, getValues]);

  useEffect(() => {
    if (isEnterprise) {
      if (!getValues('interpreterType')) {
        setValue('interpreterType', 'Qualified', { shouldValidate: true });
      }
      if (!getValues('preferredGender')) {
        setValue('preferredGender', 'Male', { shouldValidate: true });
      }
      if (!getValues('sessionDetails')) {
        setValue('sessionDetails', 'Urgent', { shouldValidate: true });
      }
    }

    if (isAslSelected && pricingPlanList.length) {
      const videoFormat = pricingPlanList.find(
        item =>
          item.label.toLowerCase().includes('video') || item.label.toLowerCase().includes('virtual')
      );
      if (videoFormat && currentSessionFormat !== videoFormat.value) {
        setValue('sessionFormat', videoFormat.value, { shouldValidate: true });
      }
    } else if (isEnterprise && pricingPlanList.length) {
      const isCurrentValid = pricingPlanList.some(item => item.value === currentSessionFormat);
      if (!currentSessionFormat || !isCurrentValid) {
        const defaultFormat =
          pricingPlanList.find(
            item =>
              item.label.toLowerCase().includes('video') ||
              item.label.toLowerCase().includes('virtual')
          )?.value || pricingPlanList[0]?.value;
        if (defaultFormat) {
          setValue('sessionFormat', defaultFormat, { shouldValidate: true });
        }
      }
    }
  }, [
    isAslSelected,
    isEnterprise,
    pricingPlanQuery.data,
    currentSessionFormat,
    setValue,
    getValues,
  ]);

  const getAnalyticsParams = () => ({
    user_type: 'client',
    service_type: serviceTypeFrom(selectedSession?.label),
    interpretation_language: languageFrom(lang1Watch?.label, lang2Watch?.label),
    industry: industryFrom(selectedInterest?.label),
  });

  const onSubmit: SubmitHandler<TFormValues> = async data => {
    let startDateTime: dayjs.Dayjs;
    let endDateTime: dayjs.Dayjs;

    if (isEnterprise) {
      const now = dayjs();
      startDateTime = now.add(2, 'minute').second(0);
      endDateTime = startDateTime.add(2, 'hour');
    } else {
      startDateTime = dayjs(data.sessionDate)
        .hour(dayjs(data.startTime).hour())
        .minute(dayjs(data.startTime).minute())
        .second(0);

      endDateTime = dayjs(data.sessionDate)
        .hour(dayjs(data.endTime).hour())
        .minute(dayjs(data.endTime).minute())
        .second(0);

      if (endDateTime.isBefore(startDateTime)) {
        endDateTime = endDateTime.add(1, 'day');
      }
    }

    if (!isEnterprise && !data.acceptTerms) {
      toast.error('You must accept the Cancellation Policy & Terms of Use');
      return;
    }

    // US Bank Account (ACH) 7-Day Verification Validation Guard
    const diffDays = startDateTime.diff(dayjs(), 'day', true);
    if (!isEnterpriseUser && !isInvoiced && paymentMethodType === 'bank' && diffDays < 7) {
      setBankWarningModalOpen(true);
      return;
    }

    const formData = new FormData();
    formData.append('language_one', data.lang1.value);
    formData.append('language_two', data.lang2.value);
    const interpreterTypeToPass = data.interpreterType || (isEnterprise ? 'Qualified' : '');
    formData.append('interpreter_type', interpreterTypeToPass);
    formData.append('type', data.sessionType);
    formData.append('format', data.sessionFormat);

    // Conditionally required
    if (data.sessionLocation) {
      const location = JSON.parse(data.sessionLocation);

      formData.append('location', location?.address);
      formData.append('lat', location?.lat);
      formData.append('lng', location?.lng);
      formData.append('isOnSite', 'true');
    }

    // Use combined datetime values
    formData.append('start_date_time', startDateTime.toISOString());
    formData.append('end_date_time', endDateTime.toISOString());
    if (paymentMethodId) {
      formData.append('paymentMethodId', paymentMethodId);
    }

    // Document Translation Files
    if (data.documentTranslation && data.uploadedFiles?.length) {
      data.uploadedFiles.forEach(file => {
        if (file) {
          formData.append('documents', file);
        }
      });
    }

    // Optional fields with Enterprise fallbacks
    const genderToPass = data.preferredGender || (isEnterprise ? 'Male' : '');
    if (genderToPass) formData.append('preferred_gender', genderToPass);

    const detailsToPass = data.sessionDetails || (isEnterprise ? 'Urgent' : '');
    if (detailsToPass) formData.append('details', detailsToPass);

    requestSessionMutation.mutate(formData);
  };

  // console.log(errors, '***e');

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <RequestSessionModalContentWrap>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid2 container spacing={2}>
            {/* LANGUAGES */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='eachInputBox'>
                <InputLabel>Select languages for interpretation</InputLabel>
                <Stack
                  direction='row'
                  alignItems='center'
                  justifyContent='space-between'
                  className='interpretationLanguagesBox'
                  gap='5px'
                >
                  <Controller
                    name='lang1'
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <Stack width={'50%'}>
                        <CommonAutocomplete
                          {...field}
                          label='English'
                          options={languages}
                          onSelect={value => {
                            field.onChange(value);
                            if (onFormChange && value) {
                              onFormChange({ ...getValues(), lang1: value });
                            }
                          }}
                        />
                        {error && (
                          <Typography color='error' variant='caption'>
                            {error.message}
                          </Typography>
                        )}
                      </Stack>
                    )}
                  />
                  <DirectionIcon />
                  <Controller
                    name='lang2'
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <Stack width={'50%'}>
                        <CommonAutocomplete
                          {...field}
                          label='Spanish'
                          options={languages}
                          onSelect={value => {
                            field.onChange(value);
                            if (onFormChange && value) {
                              onFormChange({ ...getValues(), lang2: value });
                            }
                          }}
                        />
                        {error && (
                          <Typography color='error' variant='caption'>
                            {error.message}
                          </Typography>
                        )}
                      </Stack>
                    )}
                  />
                </Stack>
              </Box>
            </Grid2>

            {/* INTERPRETER TYPE */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='eachInputBox'>
                <InputLabel>Interpreter Type</InputLabel>
                <Controller
                  name='interpreterType'
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      {...field}
                      initialvalue={isEnterprise ? 'Qualified' : 'Select Interpreter Type'}
                      error={!!errors.interpreterType}
                    >
                      <MenuItem value='Certified'>Certified</MenuItem>
                      <MenuItem value='Qualified'>Qualified</MenuItem>
                    </CustomSelect>
                  )}
                />
                {errors.interpreterType && (
                  <Typography color='error' variant='caption'>
                    {errors.interpreterType.message}
                  </Typography>
                )}
              </Box>
            </Grid2>

            {/* SESSION TYPE */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='eachInputBox'>
                <InputLabel>Session Type</InputLabel>
                <Controller
                  name='sessionType'
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      {...field}
                      initialvalue={isEnterprise ? 'Medical' : 'Select Session Type'}
                      error={!!errors.sessionType}
                    >
                      {interestList.map(item => (
                        <MenuItem value={item.value} key={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </CustomSelect>
                  )}
                />
                {errors.sessionType && (
                  <Typography color='error' variant='caption'>
                    {errors.sessionType.message}
                  </Typography>
                )}
              </Box>
            </Grid2>

            {/* SESSION FORMAT */}

            {isPricingAllowed && (
              <Grid2 size={{ xs: 12 }}>
                <Box className='eachInputBox'>
                  <InputLabel>Session Format</InputLabel>
                  {pricingPlanQuery.isLoading ? (
                    <Box
                      width={'100%'}
                      sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                    >
                      <CircularProgress size={15} />
                    </Box>
                  ) : (
                    <Controller
                      name='sessionFormat'
                      control={control}
                      render={({ field }) => (
                        <CustomSelect
                          {...field}
                          initialvalue={isEnterprise ? 'Video' : 'Select Session Format'}
                          error={!!errors.sessionFormat}
                          disabled={!isPricingAllowed || isAslSelected}
                          onClick={() => {
                            if (!isPricingAllowed) {
                              showWarnToast('Please select Interpreter Type and Session Type.');
                            }
                          }}
                        >
                          {pricingPlanList.map(item => (
                            <MenuItem value={item.value} key={item.value}>
                              <Stack
                                direction='row'
                                alignItems='center'
                                justifyContent='space-between'
                                className='menuStack'
                                width='100%'
                              >
                                <Typography>{item.label}</Typography>
                                {!isEnterprise && (
                                  <Typography>
                                    {formatHourlyRate(toClientHourlyRate(item.pricing))}
                                  </Typography>
                                )}
                              </Stack>
                            </MenuItem>
                          ))}
                        </CustomSelect>
                      )}
                    />
                  )}

                  {isAslSelected && (
                    <Stack direction='row' alignItems='center' spacing={0.75} mt={0.75}>
                      <InfoIcon IconWidth='15' IconHeight='15' IconColor='#0288d1' />
                      <Typography
                        variant='caption'
                        sx={{ color: 'info.main', fontSize: '12px', fontWeight: 500 }}
                      >
                        ASL sessions are video only
                      </Typography>
                    </Stack>
                  )}

                  {!isEnterprise && (
                    <Typography
                      variant='caption'
                      component='p'
                      sx={{ color: 'text.secondary', mt: 0.5 }}
                    >
                      Rates shown are per hour. {platformFeeNote}
                    </Typography>
                  )}

                  {errors.sessionFormat && (
                    <Typography color='error' variant='caption'>
                      {errors.sessionFormat.message}
                    </Typography>
                  )}
                </Box>
              </Grid2>
            )}

            {/* SESSION LOCATION */}

            {!isEnterprise && Boolean(isOnsite) && (
              <Grid2 size={{ xs: 12 }}>
                <Box className='eachInputBox' height={450} pr={1}>
                  <InputLabel>Pick a location</InputLabel>
                  <Controller
                    name='sessionLocation'
                    control={control}
                    render={({ field }) => (
                      <LocationPicker
                        height={400}
                        onLocationChange={data => {
                          const str = JSON.stringify(data);
                          field.onChange(str);
                        }}
                      />
                    )}
                  />
                  {errors.sessionLocation && (
                    <Typography color='error' variant='caption' display='block' mt={1}>
                      {errors.sessionLocation.message}
                    </Typography>
                  )}
                </Box>
              </Grid2>
            )}

            {/* DATE & TIME PICKERS FOR REGULAR CONSUMER USERS */}
            {!isEnterprise && (
              <>
                {/* SESSION DATE */}
                <Grid2 size={{ xs: 12 }}>
                  <Box className='eachInputBox datepickerdsgn'>
                    <InputLabel>Session Date</InputLabel>
                    <Controller
                      name='sessionDate'
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          value={field.value ? dayjs(field.value) : null}
                          onChange={val => field.onChange(val ? val.toDate() : null)}
                          minDate={dayjs()}
                          views={['year', 'month', 'day']}
                          slotProps={{
                            textField: {
                              error: !!errors.sessionDate,
                              helperText: errors.sessionDate?.message,
                              fullWidth: true,
                            },
                          }}
                        />
                      )}
                    />
                  </Box>
                </Grid2>

                {/* START TIME */}
                <Grid2 size={{ md: 6, xs: 12 }}>
                  <Box className='eachInputBox datepickerdsgn'>
                    <InputLabel>Start Time</InputLabel>
                    <Controller
                      name='startTime'
                      control={control}
                      render={({ field }) => (
                        <TimePicker
                          {...field}
                          value={field.value ? dayjs(field.value) : null}
                          onChange={val => field.onChange(val ? val.toDate() : null)}
                          views={['hours', 'minutes']}
                          slotProps={{
                            textField: {
                              error: !!errors.startTime,
                              helperText: errors.startTime?.message,
                              fullWidth: true,
                            },
                          }}
                        />
                      )}
                    />
                  </Box>
                </Grid2>

                {/* END TIME */}
                <Grid2 size={{ md: 6, xs: 12 }}>
                  <Box className='eachInputBox datepickerdsgn'>
                    <InputLabel>End Time</InputLabel>
                    <Controller
                      name='endTime'
                      control={control}
                      render={({ field }) => (
                        <TimePicker
                          {...field}
                          value={field.value ? dayjs(field.value) : null}
                          onChange={val => field.onChange(val ? val.toDate() : null)}
                          views={['hours', 'minutes']}
                          slotProps={{
                            textField: {
                              error: !!errors.endTime,
                              helperText: errors.endTime?.message,
                              fullWidth: true,
                            },
                          }}
                        />
                      )}
                    />
                  </Box>
                </Grid2>
              </>
            )}

            {/* GENDER */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='eachInputBox'>
                <InputLabel>
                  Preferred Gender <span>(Optional)</span>
                </InputLabel>
                <Controller
                  name='preferredGender'
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      {...field}
                      initialvalue={isEnterprise ? 'Male' : 'Select Gender'}
                      error={!!errors.preferredGender}
                    >
                      <MenuItem value='Male'>Male</MenuItem>
                      <MenuItem value='Female'>Female</MenuItem>
                      <MenuItem value='Choose not to disclose'>No preference</MenuItem>
                    </CustomSelect>
                  )}
                />
                {errors.preferredGender && (
                  <Typography color='error' variant='caption'>
                    {errors.preferredGender.message}
                  </Typography>
                )}
              </Box>
              <Stack direction='row' alignItems='flex-start' gap='5px' className='informationBox'>
                <i>
                  <InfoIcon />
                </i>
                <Typography className='infoText'>
                  While we offer the option to indicate a preferred gender. Please note that we
                  cannot guarantee that your preference will always be met; however we will make
                  every reasonable effort to accommodate your selection whenever possible.
                </Typography>
              </Stack>
            </Grid2>

            {/* SESSION DETAILS FOR REGULAR USERS */}
            {!isEnterprise && (
              <Grid2 size={{ xs: 12 }}>
                <Box className='eachInputBox'>
                  <InputLabel>Session Details</InputLabel>
                  <Controller
                    name='sessionDetails'
                    control={control}
                    render={({ field }) => (
                      <InputFieldCommon
                        {...field}
                        multiline
                        rows={4}
                        error={!!errors.sessionDetails}
                        helperText={errors.sessionDetails?.message}
                      />
                    )}
                  />
                </Box>
                <Stack direction='row' alignItems='flex-start' gap='5px' className='informationBox'>
                  <i>
                    <InfoIcon />
                  </i>
                  <Typography className='infoText'>
                    Please do not provide meeting links in this box. Our system will not recognize
                    them.
                  </Typography>
                </Stack>
              </Grid2>
            )}

            {/* DOCUMENT TRANSLATION */}
            {/* <Grid2 size={{ xs: 12 }}>
            <Controller
              name='documentTranslation'
              control={control}
              render={({ field }) => (
                <Button
                  className={`requestSessionTranslatebtn ${field.value ? 'active' : ''}`}
                  onClick={() => field.onChange(!field.value)}
                  disableRipple
                  type='button'
                >
                  <Typography>Document Translation</Typography>
                  <RecordingIcon IconColor='currentColor' />
                </Button>
              )}
            />
          </Grid2> */}

            {/*
          isDocumentTranslation && (
            <Grid2 size={{ xs: 12 }}>
              <Controller
                name='uploadedFiles'
                control={control}
                render={({ field }) => (
                  <FileUploadMultiple
                    supportedFileText='PNG, JPEG, PDF files only 2MB each'
                    maxFiles={5}
                    accept='image/png, image/jpeg, image/jpg, application/pdf'
                    onChange={files => field.onChange(files)}
                    size={maxFileSize}
                    error={errors.uploadedFiles?.message}
                  />
                )}
              />
            </Grid2>
          )
            */}
          </Grid2>

          {/* TERMS FOR REGULAR USERS */}
          {!isEnterprise && (
            <>
              <Controller
                name='acceptTerms'
                control={control}
                render={({ field }) => (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                      className='checkbox'
                      control={
                        <Checkbox
                          {...field}
                          checked={field.value}
                          icon={<CheckBoxEmptyIcon />}
                          checkedIcon={<CheckedIconCheckBox />}
                        />
                      }
                      label=''
                    />
                    <Typography
                      sx={{ cursor: 'pointer', pt: 3 }}
                      onClick={() => field.onChange(!field.value)}
                    >
                      Accept{' '}
                      <Box
                        component='span'
                        sx={{
                          textDecoration: 'underline',
                          cursor: 'pointer',
                        }}
                        onClick={e => {
                          e.stopPropagation();
                          window.open('/terms/', '_blank', 'noopener,noreferrer');
                        }}
                      >
                        Cancellation Policy & Terms of Use
                      </Box>
                    </Typography>
                  </Box>
                )}
              />
              {errors.acceptTerms && (
                <Typography color='error' variant='caption' display='block'>
                  {errors.acceptTerms.message}
                </Typography>
              )}
            </>
          )}

          {/* SUBMIT BUTTON */}
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='flex-end'
            className='requestSessionbtn'
          >
            <ButtonCommon
              variant='contained'
              color='primary'
              type='submit'
              isLoading={requestSessionMutation.isPending}
            >
              Request An Interpreter
            </ButtonCommon>
          </Stack>
        </form>
      </RequestSessionModalContentWrap>

      {/* BANK PAYMENT VALIDATION ERROR MODAL */}
      <MuiModalWrapper open={bankWarningModalOpen} onClose={() => setBankWarningModalOpen(false)}>
        <Box sx={{ p: 2, textAlign: 'center', maxWidth: 440, margin: '0 auto' }}>
          <Stack alignItems='center' justifyContent='center' mb={2}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                backgroundColor: '#FFF4E5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ED6C02',
              }}
            >
              <WarningIcon />
            </Box>
          </Stack>

          <Typography variant='h5' fontWeight={700} mb={1.5} color='text.primary'>
            Bank Payment Unavailable
          </Typography>

          <Typography variant='body2' color='text.secondary' mb={3} sx={{ lineHeight: 1.6 }}>
            Bank Account payments take <strong>3 to 7 business days</strong> to process and clear.
            <br />
            <br />
            Because your session is scheduled within the next <strong>7 days</strong>, bank payments
            cannot be verified in time. Please select or add a <strong>Credit / Debit Card</strong>{' '}
            for instant payment verification.
          </Typography>

          <Button
            variant='contained'
            color='primary'
            fullWidth
            onClick={() => {
              setBankWarningModalOpen(false);
              handleClose();
            }}
            sx={{ py: 1.2, borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
          >
            Use Credit / Debit Card
          </Button>
        </Box>
      </MuiModalWrapper>
    </LocalizationProvider>
  );
};

export default RequestSessionModalContent;
