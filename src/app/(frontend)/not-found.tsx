import { PageShell } from '@/components'

export default function NotFound() {
  return (
    <PageShell current="other">
      <section className="page-head band-ink">
        <div className="container head">
          <h1>Halaman tidak dijumpai</h1>
          <p className="lead">Halaman ini mungkin telah dipadam atau belum diterbitkan.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <p>
            <a className="btn btn-line" href="/">
              Kembali ke Utama
            </a>
          </p>
        </div>
      </section>
    </PageShell>
  )
}
