import Spirit from "@/components/Spirit";
import { useLanguage } from "@/components/LanguageProvider";
import { sourceLinks } from "@/lib/links";
import styles from "./ActivitySection.module.css";

const purchaseRecord = `${sourceLinks.github}/blob/main/docs/demo/first-mainnet-purchase-20261008.md#delivered-result`;

export default function ActivitySection() {
  const { t } = useLanguage();
  const copy = t.activity;
  return (
    <section className="essay-section activity-section" id="activity" aria-labelledby="activity-title">
      <div className="activity-composition editorial-inset">
        <div className="section-copy">
          <h2 className="editorial-title" id="activity-title">{copy.title[0]}<br />{copy.title[1]}</h2>
          <p className="editorial-body">{copy.body}</p>
        </div>
        <div className="activity-ledger">
          <table className={styles.receipt} aria-label={copy.region}>
            <caption>{copy.caption}</caption>
            <thead><tr>{copy.headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead>
            <tbody>
              <tr>
                <th scope="row">{copy.item}<small>{copy.buyer}</small></th>
                <td>0.001 USDC</td>
                <td><span className="ledger-status" data-status="complete"><span aria-hidden="true" />{copy.paid}</span></td>
                <td>{copy.delivered}</td>
              </tr>
            </tbody>
          </table>
          <p className="quiet-note ledger-note">{copy.asOf} <a className="text-link" href={purchaseRecord}>{copy.source}</a></p>
          <div className="activity-spirit"><Spirit state="notified" floating={false} interactive={false} /></div>
        </div>
      </div>
    </section>
  );
}
