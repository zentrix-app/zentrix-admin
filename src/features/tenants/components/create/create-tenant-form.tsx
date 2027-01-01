'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@tanstack/react-form';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useAppForm } from '@/components/ui/tanstack-form';
import { ZButton, ZCard, ZCardBody } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { apiErrorMessage } from '@/lib/api-error';
import { isConflict } from '@/lib/services/base.service';
import { useCreateTenant } from '../../api/admin-queries';
import { tenantDetailHref } from '../../routes';
import { suggestTenantCode } from '../../utils/suggest-code';
import { FIELD_GRID_CLASS } from '../form/field-styles';
import { TenantTextField } from '../form/fields';
import { infoSchema } from '../form/schemas';
import { BannerTone, TenantBanner } from '../shared/tenant-banner';

const CODE_TAKEN = 'Mã này đã có sàn khác dùng, hãy chọn mã khác';

export function CreateTenantForm() {
  const router = useRouter();
  const create = useCreateTenant();
  const form = useAppForm({
    defaultValues: { name: '', code: '' },
    validators: { onSubmit: infoSchema },
    onSubmit: async ({ value }) => {
      const body = { code: value.code, name: value.name.trim() };
      try {
        await create.mutateAsync(body);
      } catch (err) {
        if (!isConflict(err)) {
          toast.error(apiErrorMessage(err, 'Không tạo được sàn'));
          return;
        }
        // Shown on the field; the next edit of the code clears it
        form.setFieldMeta('code', (meta) => ({
          ...meta,
          errorMap: { ...meta.errorMap, onSubmit: { message: CODE_TAKEN } }
        }));
        return;
      }
      toast.success(`Đã tạo sàn ${body.name}`);
      // The setup steps are on the tenant page
      router.push(tenantDetailHref(body.code));
    }
  });
  const busy = useStore(form.store, (s) => s.isSubmitting);

  return (
    <ZCard aria-label='Thông tin sàn'>
      <ZCardBody>
        <form.AppForm>
          <form.Form className='flex flex-col gap-5'>
            <div className={FIELD_GRID_CLASS}>
              <form.AppField
                name='name'
                listeners={{
                  onChange: ({ value }) => {
                    // Follows the name until the admin types a code of their own
                    if (form.getFieldMeta('code')?.isDirty && form.getFieldValue('code')) return;
                    form.setFieldValue('code', suggestTenantCode(value), { dontUpdateMeta: true });
                  }
                }}
              >
                {() => <TenantTextField label='Tên sàn' placeholder='Sàn đối tác C' />}
              </form.AppField>
              <form.AppField name='code'>
                {() => (
                  <TenantTextField
                    label='Mã sàn'
                    mono
                    autoComplete='off'
                    placeholder='san-c'
                    hint='Gợi ý theo tên, sửa được. Không đổi được sau khi tạo.'
                  />
                )}
              </form.AppField>
            </div>
            <TenantBanner tone={BannerTone.INFO}>
              Sàn mới chưa hoạt động. Trang của sàn sẽ dẫn bạn qua từng bước còn lại: gửi thông tin
              cho sàn, SSO, webhook, sao kê và kích hoạt.
            </TenantBanner>
            <div className='flex flex-wrap justify-between gap-2.5'>
              <ZButton asChild>
                <Link href={ADMIN_ROUTES.tenants}>Huỷ</Link>
              </ZButton>
              <ZButton type='submit' variant='primary' disabled={busy}>
                {busy && <Icons.spinner className='size-4 animate-spin' />}
                Tạo sàn
              </ZButton>
            </div>
          </form.Form>
        </form.AppForm>
      </ZCardBody>
    </ZCard>
  );
}
