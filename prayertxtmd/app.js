(() => {
    'use strict';

    // --------------------------------------------------
    // Configuration
    // --------------------------------------------------

    const MESSAGE = `*** Happy New Year! ****
  
  I'm reaching out to see if you want me to pray for you, today?
  If so, reply YES - God knows who you are and what you need.
  If not, then have a wonderful day.


  Either way, I will not send you any more messages.`;

    const USER_KEY = 'prayertxtmd-username';
    const CONTACTED_KEY = 'prayertxtmd-contacted-v1.01';

    const list = document.querySelector('#list');
    const summary = document.querySelector('#summary');
    const empty = document.querySelector('#empty');

    // --------------------------------------------------
    // Volunteer identification
    // --------------------------------------------------

    function getUserName() {
        const params = new URLSearchParams(window.location.search);
        const queryName = params.get('name')?.trim();

        let userName = '';

        // Retrieve previously stored username.
        try {
            userName = localStorage.getItem(USER_KEY) || '';
        } catch {
            console.warn('Unable to retrieve stored username.');
        }

        // Query-string username takes precedence.
        if (queryName) {
            userName = queryName;
        }

        // Prompt when no username is available.
        while (!userName.trim()) {
            const input = prompt('Please enter your first name:');

            if (input === null) {
                return null;
            }

            userName = input.trim();
        }

        // Store username for subsequent visits.
        try {
            localStorage.setItem(USER_KEY, userName);
        } catch {
            console.warn('Unable to save username.');
        }

        // Remove query string after processing.
        if (queryName) {
            window.history.replaceState(
                {},
                '',
                window.location.pathname
            );
        }

        return userName;
    }

    // --------------------------------------------------
    // Initialize volunteer
    // --------------------------------------------------

    const userName = getUserName();

    if (!userName) {
        list.textContent =
            'No volunteer assigned. Please open your personalized link.';

        summary.textContent = '';
        empty.hidden = true;

        return;
    }

    // --------------------------------------------------
    // Load contacts assigned to this volunteer
    // --------------------------------------------------

    const data = Array.isArray(window.DAILY_CONTACTS)
        ? window.DAILY_CONTACTS
            .filter(contact =>
                contact &&
                typeof contact.userName === 'string' &&
                contact.userName.trim().toLowerCase() ===
                    userName.toLowerCase()
            )
            .slice(0, 10)
        : [];

    // --------------------------------------------------
    // Restore contacted status
    // --------------------------------------------------

    const KEY = `${CONTACTED_KEY}-${userName.toLowerCase()}`;

    let completed = new Set();

    try {
        completed = new Set(
            JSON.parse(localStorage.getItem(KEY) || '[]')
        );
    } catch {
        console.warn('Unable to restore contacted status.');
    }

    // --------------------------------------------------
    // Validate contacts and remove duplicate IDs
    // --------------------------------------------------

    const seen = new Set();

    const contacts = data
        .filter(c => {
            if (
                !c ||
                typeof c.id !== 'string' ||
                !c.id.trim() ||
                seen.has(c.id)
            ) {
                return false;
            }

            const digits = String(c.phone ?? '')
                .replace(/\D/g, '');

            if (!/^(1)?\d{10}$/.test(digits)) {
                return false;
            }

            seen.add(c.id);

            return true;
        })
        .map(c => ({
            id: c.id,
            phone: String(c.phone).replace(/\D/g, '')
        }));

    // --------------------------------------------------
    // Render volunteer's contact list
    // --------------------------------------------------

    function render() {
        list.replaceChildren();

        const pending = contacts.filter(
            c => !completed.has(c.id)
        );

        summary.textContent =
            `${userName}: ${pending.length} remaining ` +
            `of ${contacts.length} assigned contacts`;

        empty.hidden = pending.length !== 0;

        for (const c of pending) {
            const row = document.createElement('div');
            row.className = 'contact';

            const number = document.createElement('span');
            number.className = 'number';
            number.textContent = c.phone;

            const actions = document.createElement('div');
            actions.className = 'actions';

            // ------------------------------------------
            // SMS link
            // ------------------------------------------

            const sms = document.createElement('a');
            sms.className = 'button';
            sms.textContent = 'Text';

            const normalized = c.phone.length === 10
                ? `+1${c.phone}`
                : `+${c.phone}`;

            sms.href =
                `sms:${normalized}?body=${encodeURIComponent(MESSAGE)}`;

            // Preserve Android PWA compatibility fix.
            sms.addEventListener('click', event => {
                event.preventDefault();
                window.location.href = sms.href;
            });

            // ------------------------------------------
            // Mark contacted
            // ------------------------------------------

            const done = document.createElement('button');
            done.type = 'button';
            done.textContent = 'Mark contacted';

            done.addEventListener('click', () => {
                if (
                    !confirm(
                        `Confirm you sent the text to ${c.phone}?`
                    )
                ) {
                    return;
                }

                completed.add(c.id);

                try {
                    localStorage.setItem(
                        KEY,
                        JSON.stringify([...completed])
                    );
                } catch {
                    alert(
                        'Progress could not be saved on this device.'
                    );
                }

                render();
            });

            actions.append(sms, done);
            row.append(number, actions);
            list.append(row);
        }
    }

    // --------------------------------------------------
    // Initialize application
    // --------------------------------------------------

    render();

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker
                .register('./sw.js')
                .catch(console.warn);
        });
    }
})();
