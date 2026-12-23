/* E-mail to the admins when someone sends the Penaung Dakwah form (BUILD-NOTES section 20).
 * To: ENQUIRY_NOTIFY_TO (comma separated) if set, else every Super Admin and Admin user.
 * Without SMTP (localhost) Payload prints the e-mail in the server log instead. Never blocks or fails the form. */
import type { CollectionAfterChangeHook } from 'payload'

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const notifyNewEnquiry: CollectionAfterChangeHook = ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  const send = async () => {
    let to = (process.env.ENQUIRY_NOTIFY_TO || '').split(',').map((s) => s.trim()).filter(Boolean)
    if (!to.length) {
      const r = await req.payload.find({
        collection: 'users',
        where: { role: { in: ['super-admin', 'admin'] } },
        depth: 0,
        limit: 50,
        pagination: false,
        overrideAccess: true,
        select: { email: true },
      })
      to = r.docs.map((u) => u.email).filter(Boolean)
    }
    if (!to.length) return
    const base = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
    const link = `${base}/admin/collections/enquiries/${doc.id}`
    const row = (k: string, v: unknown) =>
      v ? `<tr><td style="padding:6px 12px 6px 0;color:#55627a;vertical-align:top">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>` : ''
    await req.payload.sendEmail({
      to,
      subject: `Pertanyaan Penaung baharu: ${doc.name}`,
      html: `<div style="font-family:Arial,Helvetica,sans-serif;color:#13294f;font-size:15px;line-height:1.5;max-width:560px">
<p style="font:600 20px Georgia,serif;margin:0 0 12px">Pertanyaan Penaung Dakwah baharu</p>
<p style="margin:0 0 16px">Seseorang berminat menjadi Penaung Dakwah. Sila hubungi mereka.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px">
${row('Nama', doc.name)}${row('Organisasi', doc.org)}${row('Telefon', doc.tel)}${row('E-mel', doc.email)}${row('Kategori', doc.tier)}${row('Mesej', doc.msg)}
</table>
<p style="margin:0"><a href="${link}" style="display:inline-block;background:#e9b824;color:#13294f;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:6px">Buka dalam CMS</a></p>
</div>`,
    })
  }
  send().catch((e) => req.payload.logger.error({ err: e, msg: 'E-mel makluman pertanyaan gagal dihantar' }))
  return doc
}
