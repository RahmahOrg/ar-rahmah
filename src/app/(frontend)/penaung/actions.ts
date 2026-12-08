'use server'

import { createEnquiry } from '@/lib/content'
import { HONEYPOT_FIELD, INTEREST_ERRORS, type InterestField, type InterestState } from './form-types'

const str = (fd: FormData, k: string) => {
  const v = fd.get(k)
  return typeof v === 'string' ? v.trim() : ''
}

/**
 * Penaung interest form (#minat). Same rules and messages as the old site.js:
 * name required, tel >= 9 digits, valid e-mail, a category picked. Plus a PDPA consent tick
 * and a honeypot. Saves an `enquiries` doc (status "Baharu") via createEnquiry(), which uses the
 * Payload local API with overrideAccess.
 */
export async function submitInterest(_prev: InterestState, fd: FormData): Promise<InterestState> {
  const values = {
    nama: str(fd, 'nama'),
    org: str(fd, 'org'),
    tel: str(fd, 'tel'),
    email: str(fd, 'email'),
    kat: str(fd, 'kat'),
    msg: str(fd, 'msg'),
    pdpa: fd.get('pdpa') != null,
  }

  // Bot filled the hidden field: pretend it worked, save nothing.
  if (str(fd, HONEYPOT_FIELD)) return { status: 'done', name: values.nama }

  const errors: Partial<Record<InterestField, string>> = {}
  if (!values.nama) errors.nama = INTEREST_ERRORS.nama
  if (values.tel.replace(/\D/g, '').length < 9) errors.tel = INTEREST_ERRORS.tel
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = INTEREST_ERRORS.email
  if (!values.kat) errors.kat = INTEREST_ERRORS.kat
  // createEnquiry() also checks that the category is one of the offered options.
  if (!values.pdpa) errors.pdpa = INTEREST_ERRORS.pdpa
  if (Object.keys(errors).length) return { status: 'error', errors, values }

  try {
    const res = await createEnquiry({
      name: values.nama,
      org: values.org,
      tel: values.tel,
      email: values.email,
      tier: values.kat,
      msg: values.msg,
      pdpa_consent: values.pdpa,
    })
    if (!res.ok) {
      const e = res.errors
      return {
        status: 'error',
        values,
        errors: {
          ...(e.name && { nama: e.name }),
          ...(e.tel && { tel: e.tel }),
          ...(e.email && { email: e.email }),
          ...(e.tier && { kat: e.tier }),
          ...(e.pdpa_consent && { pdpa: e.pdpa_consent }),
        },
      }
    }
  } catch (err) {
    console.error('[penaung] enquiry save failed', err)
    return { status: 'error', values, formError: INTEREST_ERRORS.form }
  }

  return { status: 'done', name: values.nama }
}
