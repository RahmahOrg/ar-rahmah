import type { BlockOf, BlockProps } from '../types'

/**
 * Block "home-vision": navy band with the vision statement (figure.statement + #visi-cap caption, which labels the
 * section) and the "Model pembangunan" numbered steps. Same markup as the old page.
 */
export function HomeVision({ block: b, ctx }: BlockProps<BlockOf<'home-vision'>>) {
  const steps = b.model_steps ?? []
  return (
    <section id={ctx.id} className="band-ink section" aria-labelledby="visi-cap">
      <div className="container">
        <figure data-reveal>
          <p className="statement">{b.statement}</p>
          <figcaption className="statement-cap" id="visi-cap">
            {b.heading}
          </figcaption>
        </figure>
        {b.model_title || b.model_text || steps.length ? (
          <div className="model">
            <h3>{b.model_title}</h3>
            {b.model_text ? <p>{b.model_text}</p> : null}
            <ol data-stagger>
              {steps.map((step, i) => (
                <li key={step.id ?? i}>{step.text}</li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </section>
  )
}
