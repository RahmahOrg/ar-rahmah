'use client'

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from 'react'
import { submitInterest } from './actions'
import {
  HONEYPOT_FIELD,
  INITIAL_INTEREST_STATE,
  INTEREST_ERRORS,
  type InterestField,
  type InterestState,
} from './form-types'
import styles from './penaung.module.css'

type Props = {
  /** Tier names, in order, for the #kat options. */
  tiers: string[]
  /** Last #kat option ("Belum pasti, mahu taklimat dahulu"). */
  undecided: string
  /** Text after "Terima kasih, <b>{name}</b>. " */
  doneText?: string | null
  /** PDPA consent sentence next to the checkbox (pdpa_text of the "penaung-form" block). */
  pdpaText?: string | null
}

/** Used when the block's pdpa_text is empty. Same wording as the seed. */
const DEFAULT_PDPA_TEXT =
  'Saya bersetuju Pertubuhan Ar Rahmah Malaysia menyimpan dan menggunakan maklumat peribadi ini untuk menghubungi saya berkenaan Program Penaung Dakwah, selaras dengan Akta Perlindungan Data Peribadi 2010.'

/** Required fields in DOM order (first invalid one gets focus). */
const REQUIRED: InterestField[] = ['nama', 'tel', 'email', 'kat', 'pdpa']

/** Same checks as the old site.js submit handler, plus the PDPA tick. */
function validate(form: HTMLFormElement): Partial<Record<InterestField, string>> {
  const val = (n: string) => {
    const el = form.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null
    return el ? el.value.trim() : ''
  }
  const errors: Partial<Record<InterestField, string>> = {}
  if (!val('nama')) errors.nama = INTEREST_ERRORS.nama
  if (val('tel').replace(/\D/g, '').length < 9) errors.tel = INTEREST_ERRORS.tel
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) errors.email = INTEREST_ERRORS.email
  if (!val('kat')) errors.kat = INTEREST_ERRORS.kat
  const pdpa = form.elements.namedItem('pdpa') as HTMLInputElement | null
  if (!pdpa?.checked) errors.pdpa = INTEREST_ERRORS.pdpa
  return errors
}

function focusFirstInvalid(form: HTMLFormElement | null, errors: Partial<Record<InterestField, string>>) {
  const first = REQUIRED.find((k) => errors[k])
  if (!form || !first) return
  const el = form.elements.namedItem(first) as HTMLElement | null
  el?.focus()
}

export function InterestForm({ tiers, undecided, doneText, pdpaText }: Props) {
  const [state, formAction, pending] = useActionState<InterestState, FormData>(submitInterest, INITIAL_INTEREST_STATE)
  const [clientErrors, setClientErrors] = useState<Partial<Record<InterestField, string>> | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  const done = state.status === 'done'
  // Client-side errors win until the next server answer replaces them.
  const errors = clientErrors ?? state.errors ?? {}
  const v = state.values

  useEffect(() => {
    if (done) doneRef.current?.focus()
    else if (state.status === 'error' && state.errors) focusFirstInvalid(formRef.current, state.errors)
  }, [state, done])

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // With JS: validate here (like site.js) and call the action without React's auto form reset.
    // Without JS: the browser posts to the same server action, which validates again.
    e.preventDefault()
    const form = e.currentTarget
    const found = validate(form)
    if (Object.keys(found).length) {
      setClientErrors(found)
      focusFirstInvalid(form, found)
      return
    }
    setClientErrors(null)
    const fd = new FormData(form)
    startTransition(() => formAction(fd))
  }

  const field = (k: InterestField) => (errors[k] ? 'invalid' : undefined)
  const described = (k: InterestField) => (errors[k] ? `err-${k}` : undefined)

  return (
    <>
      <form
        ref={formRef}
        className="form"
        id="minat"
        noValidate
        action={formAction}
        onSubmit={onSubmit}
        style={done ? { display: 'none' } : undefined}
        aria-busy={pending || undefined}
      >
        <div data-req="" className={field('nama')}>
          <label htmlFor="nama">Nama penuh</label>
          <input
            id="nama"
            name="nama"
            autoComplete="name"
            defaultValue={v?.nama}
            aria-invalid={errors.nama ? true : undefined}
            aria-describedby={described('nama')}
          />
          <p className="err" id="err-nama">{errors.nama || INTEREST_ERRORS.nama}</p>
        </div>
        <div>
          <label htmlFor="org">
            Syarikat atau organisasi <span className="fine">(jika ada)</span>
          </label>
          <input id="org" name="org" autoComplete="organization" defaultValue={v?.org} />
        </div>
        <div className="grid2">
          <div data-req="" className={field('tel')}>
            <label htmlFor="tel">No. telefon</label>
            <input
              id="tel"
              name="tel"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="012 345 6789"
              defaultValue={v?.tel}
              aria-invalid={errors.tel ? true : undefined}
              aria-describedby={described('tel')}
            />
            <p className="err" id="err-tel">{errors.tel || INTEREST_ERRORS.tel}</p>
          </div>
          <div data-req="" className={field('email')}>
            <label htmlFor="email">E-mel</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={v?.email}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={described('email')}
            />
            <p className="err" id="err-email">{errors.email || INTEREST_ERRORS.email}</p>
          </div>
        </div>
        <div data-req="" className={field('kat')}>
          <label htmlFor="kat">Kategori diminati</label>
          {/* Uncontrolled on purpose: ui.js preselects from [data-tier] clicks and ?kat=. */}
          <select
            id="kat"
            name="kat"
            defaultValue={v?.kat ?? ''}
            aria-invalid={errors.kat ? true : undefined}
            aria-describedby={described('kat')}
          >
            <option value="">Pilih kategori</option>
            {tiers.map((name) => (
              <option key={name}>{name}</option>
            ))}
            <option>{undecided}</option>
          </select>
          <p className="err" id="err-kat">{errors.kat || INTEREST_ERRORS.kat}</p>
        </div>
        <div>
          <label htmlFor="msg">
            Mesej <span className="fine">(pilihan)</span>
          </label>
          <textarea id="msg" name="msg" defaultValue={v?.msg} />
        </div>
        <div data-req="" className={[styles.consent, field('pdpa')].filter(Boolean).join(' ')}>
          <label htmlFor="pdpa">
            <input
              id="pdpa"
              name="pdpa"
              type="checkbox"
              value="ya"
              defaultChecked={v?.pdpa}
              aria-invalid={errors.pdpa ? true : undefined}
              aria-describedby={described('pdpa')}
            />
            <span>{pdpaText || DEFAULT_PDPA_TEXT}</span>
          </label>
          <p className="err" id="err-pdpa">{errors.pdpa || INTEREST_ERRORS.pdpa}</p>
        </div>
        {/* Honeypot: hidden from people and screen readers; bots that fill it are ignored. */}
        <div className="visually-hidden" aria-hidden="true">
          <label htmlFor={HONEYPOT_FIELD}>Jangan isi ruangan ini</label>
          <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        {state.formError && !clientErrors && (
          <div className="invalid" role="alert">
            <p className="err">{state.formError}</p>
          </div>
        )}
        <button className="btn btn-gold" type="submit" disabled={pending}>
          Hantar
        </button>
      </form>
      <div className={done ? 'done show' : 'done'} id="minat-done" tabIndex={-1} ref={doneRef}>
        Terima kasih, <b>{done ? state.name : ''}</b>. {doneText}
      </div>
    </>
  )
}
