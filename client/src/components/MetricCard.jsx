import { currency } from '../lib/constants.js'
import Icon from './Icon.jsx'

export default function MetricCard({ icon, label, amount, color, note }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon ${color}`}><Icon name={icon} size={19} /></span>
        <button className="icon-button subtle-button" aria-label={`More about ${label}`}>
          <Icon name="dots" size={19} />
        </button>
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{currency.format(amount || 0)}</div>
      <div className="metric-foot"><span>{note}</span></div>
    </article>
  )
}
