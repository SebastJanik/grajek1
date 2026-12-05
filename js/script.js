// Skrypt jest ładowany na końcu body, więc cały HTML już istnieje.

// ---------- NAWIGACJA ----------
const nav = document.querySelector('.navbar')
const menu = document.querySelector('#menu')

function updateNav() {
	nav.classList.toggle('scrolled', window.scrollY > 60)
}
window.addEventListener('scroll', updateNav, { passive: true })
updateNav()

// Zamykamy menu przez Bootstrapa, dzięki temu aria-expanded pozostaje poprawne
menu.querySelectorAll('.nav-link').forEach(link => {
	link.addEventListener('click', () => {
		if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide()
	})
})

// ---------- NAGRANIA ----------
const tracks = document.querySelectorAll('.tracks li')
tracks.forEach(track => {
	if (!track.dataset.src) {
		const soon = document.createElement('span')
		soon.className = 'soon'
		soon.textContent = 'Nagranie wkrótce'
		track.append(soon)
		return
	}
	const audio = document.createElement('audio')
	audio.controls = true
	audio.preload = 'none'
	audio.src = track.dataset.src
	audio.setAttribute('aria-label', track.querySelector('strong').textContent)
	// Tylko jedno nagranie gra naraz
	audio.addEventListener('play', () => {
		document.querySelectorAll('.tracks audio').forEach(other => {
			if (other !== audio) other.pause()
		})
	})
	track.append(audio)
})

// ---------- GALERIA ----------
const filters = document.querySelectorAll('[data-filter]')
const photos = document.querySelectorAll('.gallery button')
const preview = document.querySelector('#podglad')

filters.forEach(filter => {
	filter.addEventListener('click', () => {
		filters.forEach(other => other.setAttribute('aria-pressed', String(other === filter)))
		photos.forEach(photo => {
			photo.hidden = filter.dataset.filter !== 'all' && photo.dataset.cat !== filter.dataset.filter
		})
	})
})

photos.forEach(photo => {
	photo.addEventListener('click', () => {
		const source = photo.querySelector('img')
		const target = preview.querySelector('img')
		target.src = source.src
		target.alt = source.alt
		preview.showModal()
	})
})

preview.addEventListener('click', event => {
	if (event.target === preview || event.target.closest('button')) preview.close()
})

// ---------- OFERTA -> FORMULARZ ----------
const form = document.querySelector('#formularz')

document.querySelectorAll('[data-offer]').forEach(link => {
	link.addEventListener('click', () => {
		form.elements.okazja.value = link.dataset.offer
	})
})

// Nie pozwalamy wybrać daty z przeszłości (czas lokalny)
const today = new Date()
form.elements.data.min = [
	today.getFullYear(),
	String(today.getMonth() + 1).padStart(2, '0'),
	String(today.getDate()).padStart(2, '0'),
].join('-')

form.addEventListener('submit', event => {
	event.preventDefault()
	const status = document.querySelector('#status')
	const email = form.dataset.email
	if (!email) {
		status.textContent = 'Formularz nie jest jeszcze podłączony. Wpisz adres w data-email w pliku index.html.'
		return
	}
	const f = new FormData(form)
	const subject = `${f.get('okazja')} – zapytanie o termin ${f.get('data')}`
	const body = [
		`Imię i nazwisko: ${f.get('imie')}`,
		`Telefon: ${f.get('telefon')}`,
		`Data: ${f.get('data')}`,
		`Miejsce: ${f.get('miejsce')}`,
		`Okazja: ${f.get('okazja')}`,
		'',
		f.get('wiadomosc'),
	].join('\r\n')
	window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
	status.textContent = 'Wiadomość powinna otworzyć się w programie pocztowym. Wystarczy ją wysłać.'
})

// ---------- STOPKA ----------
document.querySelector('#rok').textContent = today.getFullYear()
