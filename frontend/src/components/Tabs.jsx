import { useSearchParams } from 'react-router'

/**
 * Sekmeler. Seçili sekme URL'de (?tab=...) tutulur: sayfa yenilenince aynı sekmede kalınır.
 * tabs: [{ id, label, render: () => JSX }]
 */
export default function Tabs({ tabs }) {
  const [params, setParams] = useSearchParams()
  const activeId = tabs.some((t) => t.id === params.get('tab')) ? params.get('tab') : tabs[0].id
  const active = tabs.find((t) => t.id === activeId)

  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === activeId}
                  className={'tab' + (t.id === activeId ? ' active' : '')}
                  onClick={() => setParams({ tab: t.id })}>
            {t.label}
          </button>
        ))}
      </div>
      {/* Sadece aktif sekmenin bileşeni çizilir; sekme değişince eski bileşen kaldırılır, yenisi veriyi çeker */}
      <div role="tabpanel">{active.render()}</div>
    </>
  )
}
