import { mediaUrl } from '@/api/endpoints';
import {
  interpreterDocumentDeleteApi,
  interpreterProfileUpdateApi,
} from '@/api/functions/profile.api';
import ButtonCommon from '@/components/layouts/common/ButtonCommon';
import ProfileEditForm, {
  IResumeState,
} from '@/components/layouts/profile/interpreter/ProfileEditForm';
import ProfileEditHead from '@/components/layouts/profile/interpreter/ProfileEditHead';
import { StructuredAddress } from '@/components/common/AddressAutocomplete';
import { useInterpreterData } from '@/hooks/react-query/useVisitor';
import { maskEIN, maskSSN, onlyDigits } from '@/lib/functions/_helpers.lib';
import { interpreterProfieUpdateSchema } from '@/lib/schema/profile.schema';
import { AccountEditInformationInterpreterMainWrap } from '@/styles/StyledComponents/AccountEditInformationInterpreterMainWrap';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, CircularProgress, Stack, Typography, useTheme } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FieldErrors, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as yup from 'yup';

type IFormData = yup.InferType<typeof interpreterProfieUpdateSchema>;

const AccountEditInformationInterpreterMain = () => {
  const { interpreterData, invalidateInterpreterData } = useInterpreterData();
  const theme = useTheme();
  const router = useRouter();
  const isResetDone = useRef(false);
  const [resume, setResume] = useState<IResumeState>({ keepExisting: true, newFile: null });
  const [isRemovingResume, setIsRemovingResume] = useState(false);
  const [structuredAddress, setStructuredAddress] = useState<StructuredAddress>({
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    lat: null,
    lng: null,
  });

  const profileUpdateMutation = useMutation({
    mutationFn: interpreterProfileUpdateApi,
    onSuccess: () => {
      invalidateInterpreterData();
      toast.success('Profile data updated successfully');
      router.push('/interpreter/dashboard/profile/');
    },
    onError: (err: any) => {
      console.error('Profile update API error:', err?.response?.data || err);
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update profile');
    },
  });

  // Default values
  const defaultValues = useMemo<IFormData>(
    () => ({
      fullName: interpreterData?.full_name || '',
      email: interpreterData?.email || '',
      phone: interpreterData?.phone || '',
      address: interpreterData?.address || '',
      gender: interpreterData?.gender || '',
      aboutMe: interpreterData?.objectives || '',
      ssn: interpreterData?.social_security_number
        ? maskSSN(interpreterData.social_security_number)
        : '',
      ein: interpreterData?.ein ? maskEIN(interpreterData.ein) : '',
      language:
        interpreterData?.languages?.map(item => ({
          label: item.language_display_name,
          value: item._id,
        })) || [],
      areaOfExpertise:
        interpreterData?.areas_of_expertise?.map(item => ({
          label: item.expertise_display_name,
          value: item._id,
        })) || [],
      certificates:
        interpreterData?.certificate_documents?.map(item =>
          mediaUrl(`interpreter_certificate/${item.document}`)
        ) || [],
      idProof:
        interpreterData?.identity_proofs?.map(item =>
          mediaUrl(`interpreter_identity_proofs/${item}`)
        ) || [],
    }),
    [interpreterData]
  );

  const { control, handleSubmit, reset } = useForm<IFormData>({
    resolver: yupResolver(interpreterProfieUpdateSchema),
    defaultValues,
    mode: 'onChange',
  });

  const onSubmit = async (data: IFormData) => {
    // Item 14: removing the stored resume (without a replacement) is a separate call.
    const existingResume = interpreterData?.resume_document || '';
    if (existingResume && !resume.keepExisting && !resume.newFile) {
      try {
        setIsRemovingResume(true);
        await interpreterDocumentDeleteApi({ type: 'resume_document', value: existingResume });
      } catch (err: any) {
        toast.error(
          err?.response?.data?.message || 'Could not remove your resume. Please try again.'
        );
        return;
      } finally {
        setIsRemovingResume(false);
      }
    }

    const formData = new FormData();
    formData.append('full_name', data.fullName);
    formData.append('phone', data.phone);
    formData.append('gender', data.gender);
    formData.append('address', data.address);
    if (structuredAddress.city) formData.append('city', structuredAddress.city);
    if (structuredAddress.state) formData.append('state', structuredAddress.state);
    if (structuredAddress.zip) formData.append('zip', structuredAddress.zip);
    if (structuredAddress.country) formData.append('country', structuredAddress.country);
    if (structuredAddress.lat !== null && structuredAddress.lat !== undefined) {
      formData.append('lat', String(structuredAddress.lat));
    }
    if (structuredAddress.lng !== null && structuredAddress.lng !== undefined) {
      formData.append('lng', String(structuredAddress.lng));
    }
    formData.append('objectives', data.aboutMe);

    const isNewSSN = Boolean(
      data.ssn && !data.ssn.includes('•') && data.ssn !== 'N/A' && onlyDigits(data.ssn).length === 9
    );
    const isNewEIN = Boolean(
      data.ein && !data.ein.includes('•') && data.ein !== 'N/A' && onlyDigits(data.ein).length === 9
    );

    const existingSSN = interpreterData?.social_security_number
      ? onlyDigits(interpreterData.social_security_number)
      : '';
    const existingEIN = interpreterData?.ein ? onlyDigits(interpreterData.ein) : '';

    const ssnToSend = isNewSSN ? onlyDigits(data.ssn!) : existingSSN;
    const einToSend = isNewEIN ? onlyDigits(data.ein!) : existingEIN;

    if (ssnToSend) {
      formData.append('social_security_number', ssnToSend);
    }
    if (einToSend) {
      formData.append('ein', einToSend);
    }

    // Item 14: never send isCertified; the SpeakWide team decides certification.
    if (resume.newFile) {
      formData.append('resume_document', resume.newFile);
    }

    if (Array.isArray(data.areaOfExpertise)) {
      data.areaOfExpertise.forEach((item: any) => {
        const val = typeof item === 'string' ? item : item?.value;
        if (val) formData.append('area_of_expertise_id', val);
      });
    }

    if (Array.isArray(data.language)) {
      data.language.forEach((item: any) => {
        const val = typeof item === 'string' ? item : item?.value;
        if (val) formData.append('language_id', val);
      });
    }

    if (Array.isArray(data.idProof)) {
      data.idProof.forEach((item: any) => {
        if (typeof item === 'string') {
          const tempArr = item.split('/interpreter_identity_proofs/');
          const fileName = tempArr[tempArr.length - 1];
          if (fileName) formData.append('identity_proofs', fileName);
        } else if (item) {
          formData.append('identity_proofs', item);
        }
      });
    }

    if (Array.isArray(data.certificates)) {
      data.certificates.forEach((item: any) => {
        if (typeof item === 'string') {
          const tempArr = item.split('/interpreter_certificate/');
          const fileName = tempArr[tempArr.length - 1];
          if (fileName) {
            formData.append('certificate_documents', fileName);
            const existingCertificate = interpreterData?.certificate_documents?.find(
              certificate => certificate.document === fileName
            );
            formData.append(
              'certificate_expiration_date',
              existingCertificate?.expiration_date || ''
            );
          }
        } else if (item && item.file) {
          formData.append('certificate_documents', item.file);
          formData.append('certificate_expiration_date', item?.expiryDate || '');
        }
      });
    }

    profileUpdateMutation.mutate(formData);
  };

  const onFormError = (errors: FieldErrors<IFormData>) => {
    console.error('Form validation errors:', errors);
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      const err = errors[firstKey as keyof IFormData];
      const msg = (err as any)?.message || 'Please check form errors';
      toast.error(msg);
    }
  };

  useEffect(() => {
    if (interpreterData?._id && !isResetDone.current) {
      reset(defaultValues);
      setStructuredAddress({
        address: interpreterData?.address || '',
        city: (interpreterData as any)?.city || '',
        state: (interpreterData as any)?.state || '',
        zip: (interpreterData as any)?.zip || '',
        country: (interpreterData as any)?.country || 'US',
        lat:
          (interpreterData as any)?.geo_loc?.coordinates?.[1] ??
          (interpreterData as any)?.lat ??
          null,
        lng:
          (interpreterData as any)?.geo_loc?.coordinates?.[0] ??
          (interpreterData as any)?.lng ??
          null,
      });
      isResetDone.current = true;
    }
  }, [interpreterData, defaultValues, reset]);

  const handleCancel = () => {
    reset();
    router.push('/interpreter/dashboard/profile/');
  };

  return (
    <AccountEditInformationInterpreterMainWrap>
      <Box className='bordered-box'>
        <Box className='inner-main-box'>
          <Typography variant='body1' fontWeight={600} mb={'10px'}>
            Profile Picture
          </Typography>
          {interpreterData?._id ? <ProfileEditHead /> : <></>}

          <Box className='form-box'>
            {interpreterData?._id ? (
              <ProfileEditForm
                control={control}
                handleSubmit={handleSubmit}
                onSubmit={onSubmit}
                onAddressSelect={setStructuredAddress}
                resume={resume}
                onResumeChange={setResume}
              />
            ) : (
              <Box>
                <CircularProgress />
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'flex-end'}
        flexWrap={'wrap'}
        spacing={'8px'}
        className='btn-stack'
        sx={{ mt: '30px' }}
      >
        <CustomButtonPrimary
          disableRipple
          variant='outlined'
          aria-label='Cancel'
          className='remove-btn'
          onClick={handleCancel}
          sx={{
            color: `${theme.palette.primary.main} !important`,
            '&:hover': {
              color: `${theme.palette.common.white} !important`,
            },
          }}
        >
          Cancel
        </CustomButtonPrimary>
        <ButtonCommon
          disableRipple
          variant='contained'
          aria-label='Save'
          className='change-btn'
          isLoading={profileUpdateMutation.isPending || isRemovingResume}
          onClick={handleSubmit(onSubmit, onFormError)}
        >
          Save
        </ButtonCommon>
      </Stack>
    </AccountEditInformationInterpreterMainWrap>
  );
};

export default AccountEditInformationInterpreterMain;
