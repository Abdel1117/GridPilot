import type { ReactNode } from 'react';

type Props = { kicker: string; title: string; lead?: string; titleWidth?: string };

/** Kicker + H2 + optional lead used at the top of every landing section. */
export default function SectionHeading({ kicker, title, lead, titleWidth }: Props): ReactNode {
  return (
    <>
      <span className="card-kicker">{kicker}</span>
      <h2 className="h2" style={{ maxWidth: titleWidth, marginBottom: lead ? undefined : 'calc(var(--space-8) * 2)' }}>
        {title}
      </h2>
      {lead ? <p className="lead">{lead}</p> : null}
    </>
  );
}
