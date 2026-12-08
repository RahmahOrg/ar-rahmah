/* Shared types for the Penaung interest form (client component <-> server action). */

/** Form field names, same as the static penaung.html form. */
export type InterestField = 'nama' | 'org' | 'tel' | 'email' | 'kat' | 'msg' | 'pdpa'

export type InterestState = {
  status: 'idle' | 'error' | 'done'
  /** Shown in the success box: "Terima kasih, <b>{name}</b>." */
  name?: string
  /** Field name -> error message (the .err text under that field). */
  errors?: Partial<Record<InterestField, string>>
  /** A general error not tied to one field (e.g. the database is down). */
  formError?: string
  /** Submitted values, so a no-JS round trip with errors keeps what the visitor typed. */
  values?: Partial<Record<Exclude<InterestField, 'pdpa'>, string>> & { pdpa?: boolean }
}

export const INITIAL_INTEREST_STATE: InterestState = { status: 'idle' }

/** Error messages: the .err texts from penaung.html, plus the PDPA consent line. */
export const INTEREST_ERRORS = {
  nama: 'Sila isi nama anda.',
  tel: 'Sila isi no. telefon yang sah.',
  email: 'Sila isi e-mel yang sah.',
  kat: 'Sila pilih satu kategori.',
  pdpa: 'Sila tandakan persetujuan ini untuk meneruskan.',
  form: 'Maaf, borang tidak dapat dihantar sekarang. Sila cuba lagi sebentar, atau hubungi kami terus.',
} as const

/** Honeypot input name. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = 'laman_web'
