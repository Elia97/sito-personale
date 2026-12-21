export type WorkListPage = { list: HTMLElement; filters: HTMLElement; get: (id: string) => HTMLElement }

function item(id: string, categories: string, open = false): string {
  return `
    <li data-work id="${id}" data-categories="${categories}" ${open ? 'data-work-open' : ''}>
      <button data-work-toggle aria-expanded="${String(open)}">${id}</button>
    </li>`
}

export function render(): WorkListPage {
  document.body.innerHTML = `
    <div data-work-filters>
      <button data-filter="all" aria-pressed="true">Tutti</button>
      <button data-filter="siti" aria-pressed="false">Siti</button>
      <button data-filter="software" aria-pressed="false">Software</button>
    </div>
    <ul data-work-list>
      ${item('smoothie', 'siti ecommerce', true)}
      ${item('pmli', 'software')}
      ${item('buondy', 'software')}
    </ul>
    <p data-work-status data-template="Lavori mostrati: {count}"></p>`
  return {
    list: document.querySelector<HTMLElement>('[data-work-list]') as HTMLElement,
    filters: document.querySelector<HTMLElement>('[data-work-filters]') as HTMLElement,
    get: (id) => document.getElementById(id) as HTMLElement,
  }
}

export function openIds(list: HTMLElement): string[] {
  return [...list.querySelectorAll('[data-work-open]')].map((element) => element.id)
}
