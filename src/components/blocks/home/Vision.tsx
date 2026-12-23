import type React from 'react'
import type { BlockOf, BlockProps } from '../types'

/**
 * Block "home-vision": navy band with the vision statement (figure.statement + #visi-cap caption, which labels the
 * section) and the "Model pembangunan" journey: numbered markers on a line that warms from blue to gold (--k = 0..1 per step),
 * the last step filled gold. Vertical on tablets and phones. CSS: .model in style.css.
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
            <ol data-stagger style={{ '--n': steps.length } as React.CSSProperties}>
              {steps.map((step, i) => (
                <li key={step.id ?? i} style={{ '--k': steps.length > 1 ? (i / (steps.length - 1)).toFixed(3) : 1 } as React.CSSProperties}>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </section>
  )
}
