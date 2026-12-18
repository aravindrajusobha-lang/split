import { Droplets, Wifi, Zap } from 'lucide-react'

const cards = [
  { title: 'Electricity', icon: Zap, position: 'back' },
  { title: 'Water', icon: Droplets, position: 'middle' },
  { title: 'Internet', icon: Wifi, position: 'front' },
]

export default function BillAssemblyGraphic() {
  return (
    <div className="bill-assembly-banner" aria-hidden="true">
      <p className="bill-assembly-banner-copy">
        <span>Shared household bills</span>
        <strong><span>Bills,</span><span>together.</span></strong>
      </p>
      <div className="bill-assembly-graphic">
        {cards.map(({ title, icon: Icon, position }) => (
          <div className={`bill-assembly-card bill-assembly-card--${position}`} key={title}>
            <span className="bill-assembly-icon"><Icon size={17} /></span>
            <span>
              <span className="bill-assembly-kicker">HOUSEHOLD BILL</span>
              <span className="bill-assembly-title">{title}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
