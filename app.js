(function () {
      'use strict';

      // ==================== 0. ADMIN AUTH CONFIG ====================
      const ADMIN_EMAIL = 'asmitkumar1130@gmail.com';
      const ADMIN_PASS = 'admin12asmit';
      const ADMIN_AUTH_KEY = 'nexusevents_admin_auth_v1';
      let adminAuthFallback = false;

      function isAdminAuthenticated() {
        try { return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true'; }
        catch (e) { return adminAuthFallback; }
      }

      function setAdminAuthenticated(val) {
        adminAuthFallback = val;
        try {
          if (val) sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
          else sessionStorage.removeItem(ADMIN_AUTH_KEY);
        } catch (e) {}
      }

      // ==================== 1. THREE.JS 3D BACKGROUND ====================
      let anim3DEnabled = true;
      let threeContext = null;

      const THEME_CONFIG = {
        obsidian: { label: 'Obsidian', fog: 0x06080d, grid: 0x6366f1, grid2: 0x1e293b, p1: 0x818cf8, p2: 0x22d3ee, p3: 0x34d399 },
        emerald:  { label: 'Emerald',  fog: 0x050a08, grid: 0x10b981, grid2: 0x0f2920, p1: 0x10b981, p2: 0x34d399, p3: 0x06b6d4 },
        cobalt:   { label: 'Cobalt',   fog: 0x040712, grid: 0x3b82f6, grid2: 0x1e294b, p1: 0x3b82f6, p2: 0x38bdf8, p3: 0xa855f7 }
      };

      function update3DTheme(themeKey) {
        if (!threeContext) return;
        const cfg = THEME_CONFIG[themeKey] || THEME_CONFIG.obsidian;
        threeContext.scene.fog.color.setHex(cfg.fog);
        threeContext.gridFloor.material.color.setHex(cfg.grid);
        threeContext.gridFloor.material.opacity = 0.24;
        threeContext.coreMesh.material.color.setHex(cfg.p1);
        threeContext.ring1.material.color.setHex(cfg.p3);
        threeContext.ring2.material.color.setHex(cfg.p2);
      }

      function init3DBackground() {
        const canvas = document.getElementById('bg-canvas');
        if (!canvas || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x06080d, 0.026);

        const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 140);
        camera.position.set(0, 2.6, 18);

        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        scene.add(new THREE.AmbientLight(0x818cf8, 0.85));
        const pLight1 = new THREE.PointLight(0x6366f1, 2.4, 70);
        pLight1.position.set(12, 12, 14);
        scene.add(pLight1);
        const pLight2 = new THREE.PointLight(0x10b981, 2.0, 70);
        pLight2.position.set(-14, -6, 10);
        scene.add(pLight2);

        // 3D Run Scrolling Perspective Cyber Floor
        const gridFloor = new THREE.GridHelper(120, 48, 0x6366f1, 0x1e293b);
        gridFloor.position.set(0, -4.5, -20);
        gridFloor.material.transparent = true;
        gridFloor.material.opacity = 0.24;
        scene.add(gridFloor);

        // High-Speed 3D Run Starfield / Light Streaks rushing toward camera
        const streakCount = 420;
        const positions = new Float32Array(streakCount * 3);
        const colors = new Float32Array(streakCount * 3);
        const c1 = new THREE.Color(0x818cf8);
        const c2 = new THREE.Color(0x22d3ee);
        const c3 = new THREE.Color(0x34d399);

        for (let i = 0; i < streakCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 56;
          positions[i * 3 + 1] = (Math.random() - 0.35) * 32;
          positions[i * 3 + 2] = Math.random() * 100 - 80;
          const r = Math.random();
          const mix = r < 0.5 ? c1.clone().lerp(c2, r * 2) : c2.clone().lerp(c3, (r - 0.5) * 2);
          colors[i * 3] = mix.r;
          colors[i * 3 + 1] = mix.g;
          colors[i * 3 + 2] = mix.b;
        }

        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const pMat = new THREE.PointsMaterial({
          size: 0.19, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending
        });
        const particles = new THREE.Points(pGeo, pMat);
        scene.add(particles);

        // Floating Core & Orbiting Cyber Rings
        const coreGroup = new THREE.Group();
        coreGroup.position.set(8, 2.2, -14);
        const coreMesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(3.0, 1),
          new THREE.MeshStandardMaterial({ color: 0x6366f1, wireframe: true, transparent: true, opacity: 0.24 })
        );
        coreGroup.add(coreMesh);
        const ring1 = new THREE.Mesh(
          new THREE.TorusGeometry(5.0, 0.04, 16, 100),
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.28 })
        );
        ring1.rotation.x = Math.PI / 3;
        coreGroup.add(ring1);
        const ring2 = new THREE.Mesh(
          new THREE.TorusGeometry(6.4, 0.03, 16, 100),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.22 })
        );
        ring2.rotation.y = Math.PI / 4;
        coreGroup.add(ring2);
        scene.add(coreGroup);

        // 3D Run Corridor Gates
        const gates = [];
        for (let i = 0; i < 4; i++) {
          const gate = new THREE.Mesh(
            new THREE.OctahedronGeometry(1.4, 0),
            new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x22d3ee : 0x6366f1, wireframe: true, transparent: true, opacity: 0.24 })
          );
          gate.position.set((i % 2 === 0 ? -1 : 1) * (9 + (i % 2) * 3), 1.2 + (i % 2), -15 - i * 18);
          scene.add(gate);
          gates.push(gate);
        }

        threeContext = { scene, gridFloor, coreMesh, ring1, ring2 };

        let targetX = 0, targetY = 2.6;
        window.addEventListener('mousemove', (e) => {
          targetX = (e.clientX / window.innerWidth - 0.5) * 3.0;
          targetY = 2.6 - (e.clientY / window.innerHeight - 0.5) * 1.4;
        });
        window.addEventListener('resize', () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        });

        const clock = new THREE.Clock();
        function animate() {
          requestAnimationFrame(animate);
          if (!anim3DEnabled) return;
          const t = clock.getElapsedTime();

          // Continuous 3D forward run effect on grid & particles
          gridFloor.position.z = ((t * 6.5) % 2.5) - 20;
          const posArr = pGeo.attributes.position.array;
          for (let i = 0; i < streakCount; i++) {
            posArr[i * 3 + 2] += 0.22;
            if (posArr[i * 3 + 2] > 20) posArr[i * 3 + 2] = -80;
          }
          pGeo.attributes.position.needsUpdate = true;

          gates.forEach((g, idx) => {
            g.position.z += 0.14;
            g.rotation.x += 0.008;
            g.rotation.y += 0.012;
            if (g.position.z > 18) g.position.z = -54 - idx * 6;
          });

          coreMesh.rotation.y = t * 0.16;
          coreMesh.rotation.x = t * 0.09;
          ring1.rotation.z = t * 0.20;
          ring2.rotation.z = -t * 0.14;

          camera.position.x += (targetX - camera.position.x) * 0.04;
          camera.position.y += (targetY - camera.position.y) * 0.04;
          camera.lookAt(0, 0.4, -12);
          renderer.render(scene, camera);
        }
        animate();
      }

      // ==================== 2. STATE & SEED DATA ====================
      const STORAGE_KEY = 'nexusevents_workspace_v4';
      const INTEREST_TAGS = ['Tech & Hackathon', 'Workshop', 'Cultural & Music', 'Sports & Outdoor', 'Networking'];

      const DEFAULT_EVENTS = [
        {
          id: 'evt-1',
          title: 'AWS Build Sprint: Full-Stack Challenge',
          category: 'Tech & Hackathon',
          club: 'AWS Cloud Club',
          date: '2026-12-12',
          time: '11:45 AM - 04:00 PM',
          venue: 'Innovation Auditorium',
          capacity: 60,
          hype: 42,
          status: 'Published',
          description: 'Design and build a complete full-stack event management solution in a high-energy 2-hour sprint, followed by live judging and prize distribution.',
          agenda: [
            '11:00 AM - Registration & Team Check-in',
            '11:45 AM - Build Sprint Kickoff',
            '02:00 PM - Live Demo & Judging',
            '03:30 PM - Prize Distribution'
          ],
          updates: [{ id: 'u-1', time: '11:30 AM', text: 'Problem statements distributed! High-speed Wi-Fi password: BuildSprint2026.' }],
          qna: [{ id: 'q-1', question: 'Can we deploy on Vercel for the final submission?', answer: 'Yes! GitHub repo + live Vercel URL are required.' }]
        },
        {
          id: 'evt-2',
          title: 'GenAI & Cloud Architecture Workshop',
          category: 'Workshop',
          club: 'Developer Student Club',
          date: '2026-12-15',
          time: '02:00 PM - 05:00 PM',
          venue: 'Seminar Hall B, Block 2',
          capacity: 40,
          hype: 29,
          status: 'Published',
          description: 'Hands-on session covering serverless APIs, vector search, and deploying production AI web apps on Vercel and AWS.',
          agenda: ['02:00 PM - Serverless Architecture Intro', '03:00 PM - Live API Integration Lab', '04:30 PM - Q&A and Swag Giveaway'],
          updates: [{ id: 'u-2', time: 'Yesterday', text: 'Please install Node.js 20+ before arriving.' }],
          qna: []
        },
        {
          id: 'evt-3',
          title: 'Starlight Acoustic & Cultural Mixer',
          category: 'Cultural & Music',
          club: 'Campus Music & Arts Society',
          date: '2026-12-18',
          time: '06:00 PM - 09:30 PM',
          venue: 'Open-Air Amphitheatre',
          capacity: 120,
          hype: 64,
          status: 'Published',
          description: 'An evening of unplugged indie music, open-mic poetry, fairy lights, and hot cocoa with fellow students and club leads.',
          agenda: ['06:00 PM - Doors Open & Acoustic Sets', '07:30 PM - Open Mic Spotlight', '08:45 PM - Jam Session & Refreshments'],
          updates: [],
          qna: []
        },
        {
          id: 'evt-4',
          title: 'Sunrise Trail Trek & Eco-Cleanup',
          category: 'Sports & Outdoor',
          club: 'Adventure & Eco Club',
          date: '2026-12-20',
          time: '06:30 AM - 10:30 AM',
          venue: 'Maitri Ridge Trailhead',
          capacity: 30,
          hype: 19,
          status: 'Published',
          description: 'Guided 5km morning nature trek followed by a community breakfast and sustainability pledge.',
          agenda: ['06:30 AM - Assembly & Warm-up', '07:00 AM - Guided Ridge Trail', '09:30 AM - Community Breakfast'],
          updates: [],
          qna: []
        },
        {
          id: 'evt-5',
          title: 'Founders & Tech Leads Roundtable',
          category: 'Networking',
          club: 'Entrepreneurship Cell',
          date: '2026-12-22',
          time: '04:00 PM - 06:00 PM',
          venue: 'Incubation Center Lounge',
          capacity: 2,
          hype: 37,
          status: 'Published',
          description: 'Intimate fireside chat with student founders and alumni engineers on shipping products and winning hackathons.',
          agenda: ['04:00 PM - Fireside Chat', '05:00 PM - Speed Networking'],
          updates: [],
          qna: []
        }
      ];

      const DEFAULT_REGISTRATIONS = [
        { id: 'reg-101', eventId: 'evt-1', name: 'Aarav Sharma', email: 'aarav@campus.edu', org: 'CSE · AWS Club', role: 'Team Lead', notes: 'Team CloudNine', status: 'Confirmed', checkedIn: true, passCode: 'NX-8492-AWS', createdAt: '2026-12-12T10:15:00' },
        { id: 'reg-102', eventId: 'evt-1', name: 'Priya Nair', email: 'priya@campus.edu', org: 'IT · Design Guild', role: 'General', notes: 'Team CloudNine', status: 'Confirmed', checkedIn: false, passCode: 'NX-3104-AWS', createdAt: '2026-12-12T10:30:00' },
        { id: 'reg-103', eventId: 'evt-5', name: 'Rohan Verma', email: 'rohan@campus.edu', org: 'E-Cell', role: 'General', notes: '', status: 'Confirmed', checkedIn: false, passCode: 'NX-7721-ECL', createdAt: '2026-12-11T16:20:00' },
        { id: 'reg-104', eventId: 'evt-5', name: 'Meera Joshi', email: 'meera@campus.edu', org: 'ECE', role: 'Speaker/Guest', notes: '', status: 'Confirmed', checkedIn: false, passCode: 'NX-5509-ECL', createdAt: '2026-12-11T17:05:00' },
        { id: 'reg-105', eventId: 'evt-5', name: 'Kabir Patel', email: 'kabir@campus.edu', org: 'CSE', role: 'General', notes: 'Hoping for a seat!', status: 'Waitlisted', checkedIn: false, passCode: 'NX-9930-WL', createdAt: '2026-12-11T18:10:00' }
      ];

      const DEFAULT_IDEAS = [
        { id: 'idea-1', title: '24-Hour Open Source Contribution Jam', author: 'Ananya Rao', desc: 'Team up to submit first PRs to popular GitHub repositories with senior mentors.', votes: 18, status: 'Approved' },
        { id: 'idea-2', title: 'UI/UX Figma Design Battle', author: 'Devansh Kulkarni', desc: '90-minute rapid prototyping competition with live design critique.', votes: 12, status: 'Under Review' }
      ];

      const DEFAULT_INBOX = [
        { id: 'msg-1', title: 'Event Live Broadcast: AWS Build Sprint', sender: 'Admin Asmit', body: 'Problem statements distributed! High-speed Wi-Fi password: BuildSprint2026.', time: '12 Dec 2026, 11:30 AM', unread: true, eventId: 'evt-1' },
        { id: 'msg-2', title: 'Waitlist Promotion Active', sender: 'NexusEvents Engine', body: 'Automatic seat promotion is enabled for Founders & Tech Leads Roundtable.', time: '11 Dec 2026, 06:15 PM', unread: false, eventId: 'evt-5' }
      ];

      const DEFAULT_FEEDBACK = [
        { id: 'fb-1', eventId: 'evt-1', author: 'Aarav Sharma', rating: 5, comment: 'Amazing sprint organization, fast Wi-Fi, and super smooth QR check-in!', sentiment: 'Positive', time: '12 Dec 2026' },
        { id: 'fb-2', eventId: 'evt-2', author: 'Sneha Gupta', rating: 4, comment: 'Great hands-on cloud lab, loved the serverless demo.', sentiment: 'Positive', time: '11 Dec 2026' },
        { id: 'fb-3', eventId: 'evt-5', author: 'Rohan Verma', rating: 3, comment: 'Good discussion, though seating capacity was a bit tight.', sentiment: 'Neutral', time: '11 Dec 2026' }
      ];

      const FAQS = [
        { q: 'How do I receive my Digital QR Pass & Automatic Certificate?', a: 'Registering issues an instant QR Pass ID. Once Admin Asmit scans or checks you in at the event gate, your Certificate of Participation is automatically unlocked under "My Passes & Certs".' },
        { q: 'How does the AI Event Recommendation engine work?', a: 'Select your preferred categories on the Overview page. NexusEvents scores every published event based on your interests, saved bookmarks, and community hype.' },
        { q: 'How does Admin Asmit manage events and QR entry?', a: 'Click "Admin Login" and sign in with asmitkumar1130@gmail.com to unlock event creation, QR Gate Check-In, live analytics, and AI feedback sentiment analysis.' }
      ];

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.events) && Array.isArray(parsed.registrations)) {
              return {
                events: parsed.events,
                registrations: parsed.registrations,
                savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
                ideas: Array.isArray(parsed.ideas) ? parsed.ideas : JSON.parse(JSON.stringify(DEFAULT_IDEAS)),
                inbox: Array.isArray(parsed.inbox) ? parsed.inbox : JSON.parse(JSON.stringify(DEFAULT_INBOX)),
                feedback: Array.isArray(parsed.feedback) ? parsed.feedback : JSON.parse(JSON.stringify(DEFAULT_FEEDBACK)),
                interests: Array.isArray(parsed.interests) ? parsed.interests : ['Tech & Hackathon', 'Workshop'],
                profile: parsed.profile || { name: 'Campus Member', email: 'member@campus.edu', org: 'CSE · Tech Club', role: 'Attendee' },
                users: Array.isArray(parsed.users) ? parsed.users : [],
                theme: parsed.theme || 'obsidian'
              };
            }
          }
        } catch (e) {}
        return {
          events: JSON.parse(JSON.stringify(DEFAULT_EVENTS)),
          registrations: JSON.parse(JSON.stringify(DEFAULT_REGISTRATIONS)),
          savedIds: ['evt-1', 'evt-3'],
          ideas: JSON.parse(JSON.stringify(DEFAULT_IDEAS)),
          inbox: JSON.parse(JSON.stringify(DEFAULT_INBOX)),
          feedback: JSON.parse(JSON.stringify(DEFAULT_FEEDBACK)),
          interests: ['Tech & Hackathon', 'Workshop'],
          profile: { name: 'Campus Member', email: 'member@campus.edu', org: 'CSE · Tech Club', role: 'Attendee' },
          users: [],
          theme: 'obsidian'
        };
      }

      const DB_NAME = 'NexusEventsDB';
      const DB_VERSION = 1;
      const VAULT_KEY = 'nexusevents_vault_v1';
      let idbHandle = null;

      function initDatabase() {
        try {
          if (!window.indexedDB) return;
          const req = window.indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = (ev) => {
            const db = ev.target.result;
            if (!db.objectStoreNames.contains('workspace')) db.createObjectStore('workspace', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots', { keyPath: 'id' });
          };
          req.onsuccess = (ev) => {
            idbHandle = ev.target.result;
            const statusEl = document.getElementById('db-engine-status');
            if (statusEl) statusEl.textContent = 'NexusDB · IndexedDB Connected & Syncing';
            syncToIndexedDB();
          };
        } catch (e) {}
      }

      function syncToIndexedDB() {
        if (!idbHandle) return;
        try {
          const tx = idbHandle.transaction(['workspace'], 'readwrite');
          tx.objectStore('workspace').put({ id: 'active_state', updatedAt: new Date().toISOString(), data: state });
        } catch (e) {}
      }

      function loadVaultSnapshots() {
        try {
          const raw = localStorage.getItem(VAULT_KEY);
          const parsed = raw ? JSON.parse(raw) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
      }

      function saveVaultSnapshots(list) {
        const trimmed = list.slice(0, 15);
        try { localStorage.setItem(VAULT_KEY, JSON.stringify(trimmed)); } catch (e) {}
        if (idbHandle) {
          try {
            const tx = idbHandle.transaction(['snapshots'], 'readwrite');
            const store = tx.objectStore('snapshots');
            trimmed.forEach((snap) => store.put(snap));
          } catch (e) {}
        }
      }

      function createDatabaseSnapshot(label) {
        const snapshots = loadVaultSnapshots();
        const snap = {
          id: 'snap-' + Date.now(),
          label: label || 'Manual Checkpoint',
          createdAt: new Date().toLocaleString(),
          counts: {
            events: state.events.length,
            registrations: state.registrations.length,
            users: (state.users || []).length,
            feedback: state.feedback.length
          },
          payload: JSON.parse(JSON.stringify(state))
        };
        snapshots.unshift(snap);
        saveVaultSnapshots(snapshots);
        return snap;
      }

      function saveState() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        syncToIndexedDB();
      }

      let state = loadState();
      let activePage = 'overview';
      let adminTab = 'events';
      let filterSavedOnly = false;
      let filterClub = '';
      let discoveryMode = 'all';
      let overviewChart = null;
      let capacityChart = null;
      let categoryChart = null;
      let sentimentChart = null;
      let confirmCallback = null;
      let activeCertData = null;
      let activeQrData = null;

      function applyTheme(themeKey) {
        const key = THEME_CONFIG[themeKey] ? themeKey : 'obsidian';
        state.theme = key;
        document.documentElement.setAttribute('data-theme', key);
        const lbl = document.getElementById('label-theme-name');
        if (lbl) lbl.textContent = THEME_CONFIG[key].label;
        update3DTheme(key);
        saveState();
      }

      // ==================== 3. HELPERS ====================
      function escapeHtml(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      }

      function getCategoryGradient(cat) {
        switch (cat) {
          case 'Tech & Hackathon': return 'from-indigo-600/40 via-violet-600/20 to-slate-900';
          case 'Workshop': return 'from-cyan-600/40 via-blue-600/20 to-slate-900';
          case 'Cultural & Music': return 'from-fuchsia-600/40 via-rose-600/20 to-slate-900';
          case 'Sports & Outdoor': return 'from-emerald-600/40 via-teal-600/20 to-slate-900';
          default: return 'from-amber-600/40 via-orange-600/20 to-slate-900';
        }
      }

      function getCategoryBadgeColor(cat) {
        switch (cat) {
          case 'Tech & Hackathon': return 'border-indigo-400/35 bg-indigo-500/15 text-indigo-300';
          case 'Workshop': return 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300';
          case 'Cultural & Music': return 'border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-300';
          case 'Sports & Outdoor': return 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300';
          default: return 'border-amber-400/35 bg-amber-500/15 text-amber-300';
        }
      }

      function getEventCounts(eventId) {
        const regs = state.registrations.filter((r) => r.eventId === eventId);
        return {
          confirmed: regs.filter((r) => r.status === 'Confirmed').length,
          waitlisted: regs.filter((r) => r.status === 'Waitlisted').length,
          checkedIn: regs.filter((r) => r.checkedIn).length,
          total: regs.length
        };
      }

      function generatePassCode(title) {
        const prefix = (title || 'EVT').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'EVT';
        const num = Math.floor(1000 + Math.random() * 9000);
        return `NX-${num}-${prefix}`;
      }

      function buildQrSvg(code, sizeClass = 'h-12 w-12') {
        let seed = 0;
        for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 999983;
        const cells = [];
        const size = 7;
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const isCorner = (r < 2 && c < 2) || (r < 2 && c >= size - 2) || (r >= size - 2 && c < 2);
            seed = (seed * 16807) % 2147483647;
            if (isCorner || seed % 2 === 0) {
              cells.push(`<rect x="${c * 6 + 2}" y="${r * 6 + 2}" width="5" height="5" rx="1" fill="#e0e7ff"/>`);
            }
          }
        }
        return `<svg viewBox="0 0 46 46" class="${sizeClass} rounded-lg bg-slate-950/90 p-1 border border-indigo-400/30" aria-hidden="true">${cells.join('')}</svg>`;
      }

      function analyzeSentiment(rating, text) {
        const lower = (text || '').toLowerCase();
        const negWords = ['bad', 'poor', 'slow', 'late', 'boring', 'worst', 'issue', 'problem', 'tight'];
        const posWords = ['great', 'amazing', 'awesome', 'love', 'loved', 'smooth', 'fast', 'good', 'best', 'helpful'];
        let score = rating * 2;
        posWords.forEach((w) => { if (lower.includes(w)) score += 1; });
        negWords.forEach((w) => { if (lower.includes(w)) score -= 2; });
        if (score >= 8) return 'Positive';
        if (score >= 5) return 'Neutral';
        return 'Needs Improvement';
      }

      function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const colors = {
          success: 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200',
          error: 'border-rose-500/40 bg-rose-950/90 text-rose-200',
          info: 'border-indigo-500/40 bg-slate-900/95 text-indigo-100'
        };
        const el = document.createElement('div');
        el.className = `glass animate-fade-in flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl ${colors[type] || colors.info}`;
        el.textContent = message;
        container.appendChild(el);
        setTimeout(() => { el.remove(); }, 3200);
      }

      function openConfirm(title, message, onConfirm) {
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-message').textContent = message;
        confirmCallback = onConfirm;
        openModal('modal-confirm');
      }

      function closeConfirm() {
        closeModal('modal-confirm');
        confirmCallback = null;
      }

      function updateCountdown() {
        const published = state.events.filter((e) => e.status === 'Published').sort((a, b) => a.date.localeCompare(b.date));
        const targetEvt = published.find((e) => new Date(e.date + 'T23:59:59') >= new Date()) || published[0];
        if (!targetEvt) return;
        document.getElementById('spotlight-title').textContent = targetEvt.title;
        const diff = Math.max(0, new Date(targetEvt.date + 'T18:00:00').getTime() - Date.now());
        document.getElementById('cd-days').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
      }

      // ==================== 4. NAVIGATION & RENDERING ====================
      function navigateTo(page) {
        if (page === 'admin' && !isAdminAuthenticated()) {
          openAdminLoginModal();
          return;
        }
        activePage = page;
        const sb = document.getElementById('workspace-sidebar');
        if (window.innerWidth < 1024) {
          sb.classList.add('hidden');
          sb.classList.remove('flex', 'bg-slate-950/95');
        }
        renderAll();
      }

      function renderAll() {
        const isAuthed = isAdminAuthenticated();
        const published = state.events.filter((e) => e.status === 'Published');
        const unreadCount = state.inbox.filter((m) => m.unread).length;

        document.getElementById('sidebar-op-name').textContent = isAuthed ? 'Asmit Kumar' : state.profile.name;
        document.getElementById('sidebar-op-email').textContent = isAuthed ? ADMIN_EMAIL : state.profile.email;
        document.getElementById('sidebar-badge-admin').classList.toggle('hidden', !isAuthed);
        document.getElementById('top-operator-name').textContent = isAuthed ? 'Asmit (Admin)' : state.profile.name;
        document.getElementById('label-top-auth').textContent = isAuthed ? 'Sign Out' : 'Admin Login';
        document.getElementById('icon-top-auth').setAttribute('data-lucide', isAuthed ? 'log-out' : 'lock');
        document.getElementById('sidebar-admin-icon').setAttribute('data-lucide', isAuthed ? 'shield-check' : 'lock');

        document.getElementById('nav-badge-events').textContent = published.length;
        document.getElementById('nav-badge-regs').textContent = state.registrations.length;
        document.getElementById('nav-badge-inbox').textContent = unreadCount;
        const topUnread = document.getElementById('badge-top-unread');
        topUnread.textContent = unreadCount;
        topUnread.classList.toggle('hidden', unreadCount === 0);

        document.querySelectorAll('.nav-item').forEach((btn) => {
          const target = btn.getAttribute('data-nav');
          btn.className = target === activePage
            ? 'nav-item flex w-full items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition'
            : 'nav-item flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800/60 hover:text-white transition';
        });

        const dbBadge = document.getElementById('nav-badge-db');
        if (dbBadge) dbBadge.textContent = loadVaultSnapshots().length;

        ['overview', 'events', 'registrations', 'requests', 'inbox', 'profile', 'admin', 'database'].forEach((p) => {
          document.getElementById(`page-${p}`).classList.toggle('hidden', activePage !== p);
        });

        if (activePage === 'overview') renderOverview();
        if (activePage === 'events') renderEventsPage();
        if (activePage === 'registrations') renderRegistrationsPage();
        if (activePage === 'requests') renderRequestsPage();
        if (activePage === 'inbox') renderInboxPage();
        if (activePage === 'profile') renderProfilePage();
        if (activePage === 'admin') renderAdminPage();
        if (activePage === 'database') renderDatabasePage();

        if (typeof lucide !== 'undefined') lucide.createIcons();
      }

      function renderOverview() {
        const published = state.events.filter((e) => e.status === 'Published');
        const uniqueClubs = [...new Set(published.map((e) => e.club))];
        const certsUnlocked = state.registrations.filter((r) => r.checkedIn).length;
        const totalCap = published.reduce((acc, e) => acc + (e.capacity || 0), 0);
        const fillRate = totalCap > 0 ? Math.min(100, Math.round((state.registrations.length / totalCap) * 100)) : 0;

        document.getElementById('ov-events').textContent = published.length;
        document.getElementById('ov-clubs').textContent = uniqueClubs.length;
        document.getElementById('ov-passes').textContent = state.registrations.length;
        document.getElementById('ov-certs').textContent = certsUnlocked;
        const fillEl = document.getElementById('ov-fill-rate');
        if (fillEl) fillEl.textContent = `${fillRate}% Fill`;

        const pulseCanvas = document.getElementById('chart-overview-pulse');
        if (pulseCanvas && typeof Chart !== 'undefined') {
          if (overviewChart) overviewChart.destroy();
          const evLabels = published.map((e) => e.title.length > 16 ? e.title.slice(0, 14) + '…' : e.title);
          overviewChart = new Chart(pulseCanvas, {
            type: 'bar',
            data: {
              labels: evLabels,
              datasets: [
                { label: 'Registered', data: published.map((e) => getEventCounts(e.id).confirmed), backgroundColor: '#10b981', borderRadius: 6 },
                { label: 'Hype Score', data: published.map((e) => e.hype || 0), backgroundColor: '#6366f1', borderRadius: 6 }
              ]
            },
            options: {
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { labels: { color: '#cbd5e1', boxWidth: 12 } } },
              scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true }
              }
            }
          });
        }

        // AI Interest Pills
        document.getElementById('ai-interest-pills').innerHTML = INTEREST_TAGS.map((tag) => {
          const active = state.interests.includes(tag);
          return `<button data-action="toggle-interest" data-tag="${escapeHtml(tag)}" type="button" class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${active ? 'border-indigo-400 bg-indigo-500/25 text-indigo-200' : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white'}">${escapeHtml(tag)}</button>`;
        }).join('');

        // Compute AI Recommendations
        const scored = published.map((ev) => {
          let score = 62;
          let reason = 'Popular campus event';
          if (state.interests.includes(ev.category)) {
            score += 26;
            reason = `Matches your ${ev.category} interest`;
          }
          if (state.savedIds.includes(ev.id)) {
            score += 7;
            reason = 'Bookmarked & matches your profile';
          }
          score = Math.min(99, score + Math.min(4, Math.floor((ev.hype || 0) / 15)));
          return { ev, score, reason };
        }).sort((a, b) => b.score - a.score).slice(0, 3);

        document.getElementById('grid-ai-recs').innerHTML = scored.map(({ ev, score, reason }) => `
          <div class="glass-card flex flex-col justify-between rounded-2xl p-4">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">${score}% AI Match</span>
                <span class="text-[11px] text-slate-400">${escapeHtml(ev.date)}</span>
              </div>
              <h3 class="mt-2.5 text-sm font-bold text-white">${escapeHtml(ev.title)}</h3>
              <p class="mt-1 text-xs text-indigo-300">${escapeHtml(reason)}</p>
            </div>
            <div class="mt-3 flex gap-2 pt-2 border-t border-slate-800/80">
              <button data-action="view-event" data-id="${escapeHtml(ev.id)}" type="button" class="flex-1 rounded-xl border border-slate-700 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Details</button>
              <button data-action="one-click-register" data-id="${escapeHtml(ev.id)}" type="button" class="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-1.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-cyan-400">⚡ 1-Click</button>
            </div>
          </div>
        `).join('');

        const sortedEvents = [...published].sort((a, b) => a.date.localeCompare(b.date));
        document.getElementById('timeline-container').innerHTML = sortedEvents.length === 0
          ? '<p class="text-sm text-slate-400">No upcoming events scheduled.</p>'
          : `<div class="relative space-y-4 border-l-2 border-indigo-500/30 pl-5 ml-2">` +
            sortedEvents.map((ev) => `
              <div class="relative flex flex-col justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:flex-row sm:items-center">
                <span class="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-indigo-400 bg-slate-950"></span>
                <div>
                  <div class="flex flex-wrap items-center gap-2 text-xs">
                    <span class="font-mono font-bold text-cyan-300">${escapeHtml(ev.date)}</span>
                    <span class="text-slate-500">·</span>
                    <span class="text-slate-300">${escapeHtml(ev.time)}</span>
                    <span class="rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCategoryBadgeColor(ev.category)}">${escapeHtml(ev.category)}</span>
                  </div>
                  <h4 class="mt-1 text-base font-bold text-white">${escapeHtml(ev.title)}</h4>
                  <p class="text-xs text-slate-400">${escapeHtml(ev.club)} · ${escapeHtml(ev.venue)}</p>
                </div>
                <button data-action="view-event" data-id="${escapeHtml(ev.id)}" type="button" class="self-start rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 sm:self-center">
                  View &amp; Register
                </button>
              </div>
            `).join('') + `</div>`;

        document.getElementById('faq-list').innerHTML = FAQS.map((item, idx) => `
          <div class="glass rounded-2xl overflow-hidden">
            <button data-action="toggle-faq" data-idx="${idx}" type="button" class="flex w-full items-center justify-between p-4 text-left text-sm font-bold text-white hover:bg-slate-800/30">
              <span>${escapeHtml(item.q)}</span>
              <i data-lucide="chevron-down" class="h-4 w-4 text-slate-400"></i>
            </button>
            <div id="faq-ans-${idx}" class="hidden border-t border-slate-800/80 px-4 py-3 text-xs leading-relaxed text-slate-300">
              ${escapeHtml(item.a)}
            </div>
          </div>
        `).join('');
      }

      function renderEventsPage() {
        const published = state.events.filter((e) => e.status === 'Published');
        const uniqueClubs = [...new Set(published.map((e) => e.club))];
        document.getElementById('badge-saved-count').textContent = state.savedIds.length;

        const btnSaved = document.getElementById('btn-filter-saved');
        btnSaved.className = filterSavedOnly
          ? 'flex items-center gap-1.5 rounded-xl border border-rose-400/60 bg-rose-500/20 px-3.5 py-2.5 text-sm font-semibold text-rose-200 transition'
          : 'flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-white';

        const btnClearClub = document.getElementById('btn-clear-club-filter');
        if (filterClub) {
          btnClearClub.classList.remove('hidden');
          btnClearClub.textContent = `Club: ${filterClub} ✕`;
        } else {
          btnClearClub.classList.add('hidden');
        }

        const q = (document.getElementById('input-p-search').value || '').trim().toLowerCase();
        const cat = document.getElementById('select-p-category').value;
        const avail = document.getElementById('select-p-availability').value;

        let filtered = published.filter((ev) => {
          const blob = `${ev.title} ${ev.venue} ${ev.club} ${ev.category} ${ev.description}`.toLowerCase();
          const counts = getEventCounts(ev.id);
          const isFull = counts.confirmed >= ev.capacity;
          let matchesQ = !q || blob.includes(q);
          if (q && (q.includes('open') || q.includes('seat') || q.includes('free'))) matchesQ = matchesQ || !isFull;
          if (q && q.includes('trending')) matchesQ = matchesQ || (ev.hype || 0) >= 25;
          const matchesCat = cat === 'All' || ev.category === cat;
          const matchesClub = !filterClub || ev.club === filterClub;
          const matchesSaved = !filterSavedOnly || state.savedIds.includes(ev.id);
          const matchesAvail = avail === 'All' || (avail === 'Open' && !isFull) || (avail === 'Full' && isFull);
          const matchesDiscovery = discoveryMode === 'all'
            || (discoveryMode === 'trending' && (ev.hype || 0) >= 20)
            || (discoveryMode === 'filling' && !isFull && (counts.confirmed / Math.max(1, ev.capacity)) >= 0.4)
            || (discoveryMode === 'recommended' && state.interests.includes(ev.category));
          return matchesQ && matchesCat && matchesAvail && matchesSaved && matchesClub && matchesDiscovery;
        });
        if (discoveryMode === 'trending') filtered = [...filtered].sort((a, b) => (b.hype || 0) - (a.hype || 0));

        document.querySelectorAll('[data-discovery]').forEach((chip) => {
          const active = chip.getAttribute('data-discovery') === discoveryMode;
          chip.className = active
            ? 'rounded-full border border-indigo-400/50 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200'
            : 'rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-semibold text-slate-300 hover:text-white';
        });

        const grid = document.getElementById('grid-p-events');
        grid.innerHTML = filtered.length === 0
          ? `<div class="glass col-span-full rounded-2xl p-10 text-center"><p class="text-base font-semibold text-slate-200">No matching events found</p></div>`
          : filtered.map((ev) => {
              const counts = getEventCounts(ev.id);
              const pct = Math.min(100, Math.round((counts.confirmed / Math.max(1, ev.capacity)) * 100));
              const isFull = counts.confirmed >= ev.capacity;
              const isSaved = state.savedIds.includes(ev.id);
              const latestUpdate = ev.updates && ev.updates.length ? ev.updates[ev.updates.length - 1] : null;
              return `
                <article class="glass-card flex flex-col justify-between overflow-hidden rounded-2xl">
                  <div>
                    <div class="bg-gradient-to-br ${getCategoryGradient(ev.category)} p-5 pb-4">
                      <div class="flex items-center justify-between gap-2">
                        <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeColor(ev.category)}">${escapeHtml(ev.category)}</span>
                        <div class="flex items-center gap-1.5">
                          <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${isFull ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'}">
                            ${isFull ? 'Waitlist Open' : `${ev.capacity - counts.confirmed} seats left`}
                          </span>
                          <button data-action="toggle-save" data-id="${escapeHtml(ev.id)}" type="button" title="Bookmark Event" class="rounded-lg p-1.5 transition ${isSaved ? 'bg-rose-500/25 text-rose-300' : 'bg-slate-900/50 text-slate-400 hover:text-white'}">
                            <i data-lucide="bookmark" class="h-3.5 w-3.5"></i>
                          </button>
                        </div>
                      </div>
                      <h3 class="mt-3 text-lg font-bold leading-snug text-white">${escapeHtml(ev.title)}</h3>
                      <p class="mt-1 text-xs font-medium text-indigo-200/90">Hosted by ${escapeHtml(ev.club)}</p>
                    </div>
                    <div class="space-y-3 p-5 pt-4">
                      <p class="line-clamp-2 text-sm text-slate-300">${escapeHtml(ev.description)}</p>
                      <div class="space-y-1.5 text-xs text-slate-400">
                        <div class="flex items-center gap-2"><i data-lucide="calendar" class="h-3.5 w-3.5 text-indigo-400"></i><span>${escapeHtml(ev.date)} · ${escapeHtml(ev.time)}</span></div>
                        <div class="flex items-center gap-2"><i data-lucide="map-pin" class="h-3.5 w-3.5 text-cyan-400"></i><span>${escapeHtml(ev.venue)}</span></div>
                      </div>
                      ${latestUpdate ? `<div class="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200"><span class="font-semibold">Update:</span> ${escapeHtml(latestUpdate.text)}</div>` : ''}
                      <div>
                        <div class="mb-1 flex justify-between text-[11px] text-slate-400"><span>Capacity</span><span>${counts.confirmed} / ${ev.capacity} registered</span></div>
                        <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full ${isFull ? 'bg-amber-400' : 'bg-gradient-to-r from-indigo-500 to-emerald-400'}" style="width: ${pct}%"></div></div>
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 border-t border-slate-800/80 p-4 pt-3">
                    <button data-action="upvote-hype" data-id="${escapeHtml(ev.id)}" type="button" class="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/70 px-2.5 py-2 text-xs font-semibold text-amber-300 hover:border-amber-400/50">
                      <i data-lucide="flame" class="h-3.5 w-3.5"></i><span>${ev.hype || 0}</span>
                    </button>
                    <button data-action="view-event" data-id="${escapeHtml(ev.id)}" type="button" class="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white">Details</button>
                    <button data-action="one-click-register" data-id="${escapeHtml(ev.id)}" type="button" class="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-2 text-xs font-bold text-slate-950 shadow hover:from-emerald-400 hover:to-cyan-400">${isFull ? '⚡ Waitlist' : '⚡ 1-Click'}</button>
                    <button data-action="open-register" data-id="${escapeHtml(ev.id)}" type="button" title="Custom / Team Registration" class="rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25">+</button>
                  </div>
                </article>
              `;
            }).join('');

        document.getElementById('grid-clubs').innerHTML = uniqueClubs.map((clubName) => {
          const clubEvents = published.filter((e) => e.club === clubName);
          const clubRegs = state.registrations.filter((r) => clubEvents.some((e) => e.id === r.eventId)).length;
          return `
            <div class="glass-card flex items-center justify-between gap-3 rounded-2xl p-4">
              <div>
                <h4 class="text-sm font-bold text-white">${escapeHtml(clubName)}</h4>
                <p class="mt-0.5 text-xs text-slate-400">${clubEvents.length} active event${clubEvents.length > 1 ? 's' : ''} · ${clubRegs} registrations</p>
              </div>
              <button data-action="filter-club" data-club="${escapeHtml(clubName)}" type="button" class="rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:border-cyan-400/50">Filter</button>
            </div>
          `;
        }).join('');
      }

      function renderRegistrationsPage() {
        const emailFilter = (document.getElementById('input-p-email-filter').value || '').trim().toLowerCase();
        const passes = state.registrations.filter((r) => !emailFilter || r.email.toLowerCase().includes(emailFilter));
        const container = document.getElementById('list-p-passes');

        container.innerHTML = passes.length === 0
          ? `<div class="glass col-span-full rounded-2xl p-10 text-center"><p class="text-base font-semibold text-slate-200">No registrations found</p></div>`
          : passes.map((reg) => {
              const ev = state.events.find((e) => e.id === reg.eventId);
              if (!ev) return '';
              return `
                <div class="glass-card flex flex-col justify-between rounded-2xl p-5">
                  <div>
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${reg.status === 'Confirmed' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : 'border-amber-400/30 bg-amber-500/15 text-amber-300'}">
                          ${escapeHtml(reg.status)}${reg.checkedIn ? ' · Checked In' : ''}
                        </span>
                        <h3 class="mt-2 text-lg font-bold text-white">${escapeHtml(ev.title)}</h3>
                        <p class="text-xs text-slate-400">${escapeHtml(ev.date)} · ${escapeHtml(ev.time)} · ${escapeHtml(ev.venue)}</p>
                      </div>
                      <button data-action="open-qr" data-id="${escapeHtml(reg.id)}" type="button" title="Open Full-Screen QR Gate Pass" class="flex items-center gap-2.5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-2.5 transition hover:border-indigo-400">
                        ${buildQrSvg(reg.passCode)}
                        <div class="text-right">
                          <p class="text-[10px] uppercase tracking-wider text-indigo-300">QR Gate Pass</p>
                          <p class="font-mono text-xs font-bold text-white">${escapeHtml(reg.passCode)}</p>
                        </div>
                      </button>
                    </div>
                    <div class="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
                      <div><span class="text-slate-400">Attendee:</span> <span class="font-medium text-white">${escapeHtml(reg.name)}</span></div>
                      <div><span class="text-slate-400">Email:</span> <span class="font-medium text-white">${escapeHtml(reg.email)}</span></div>
                      <div><span class="text-slate-400">Pass Type:</span> <span class="font-medium text-indigo-300">${escapeHtml(reg.role)}</span></div>
                      <div><span class="text-slate-400">Certificate:</span> <span class="font-medium ${reg.checkedIn ? 'text-amber-300' : 'text-slate-500'}">${reg.checkedIn ? 'Unlocked' : 'Check-in required'}</span></div>
                    </div>
                  </div>
                  <div class="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-800/80 pt-3">
                    ${reg.checkedIn ? `<button data-action="open-cert" data-id="${escapeHtml(reg.id)}" type="button" class="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25">Certificate</button>` : ''}
                    <button data-action="open-feedback" data-id="${escapeHtml(reg.id)}" type="button" class="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">Feedback</button>
                    <button data-action="copy-pass" data-code="${escapeHtml(reg.passCode)}" type="button" class="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Copy ID</button>
                    <button data-action="cancel-reg" data-id="${escapeHtml(reg.id)}" type="button" class="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20">Cancel</button>
                  </div>
                </div>
              `;
            }).join('');
      }

      function renderRequestsPage() {
        document.getElementById('list-ideas').innerHTML = state.ideas.map((idea) => `
          <div class="glass-card flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${idea.status === 'Approved' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : 'border-amber-400/30 bg-amber-500/15 text-amber-300'}">${escapeHtml(idea.status)}</span>
                <span class="text-xs text-slate-400">By ${escapeHtml(idea.author)}</span>
              </div>
              <h3 class="mt-2.5 text-base font-bold text-white">${escapeHtml(idea.title)}</h3>
              <p class="mt-1 text-xs leading-relaxed text-slate-300">${escapeHtml(idea.desc)}</p>
            </div>
            <div class="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
              <button data-action="vote-idea" data-id="${escapeHtml(idea.id)}" type="button" class="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:border-indigo-400">
                <i data-lucide="thumbs-up" class="h-3.5 w-3.5"></i><span>Upvote (${idea.votes})</span>
              </button>
              ${isAdminAuthenticated() ? `<button data-action="approve-idea" data-id="${escapeHtml(idea.id)}" type="button" class="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">${idea.status === 'Approved' ? 'Mark Pending' : 'Approve Idea'}</button>` : ''}
            </div>
          </div>
        `).join('');
      }

      function renderInboxPage() {
        const unread = state.inbox.filter((m) => m.unread).length;
        document.getElementById('inbox-summary').textContent = `${unread} unread · ${state.inbox.length} total`;
        const list = document.getElementById('list-inbox');
        list.innerHTML = state.inbox.length === 0
          ? `<div class="glass rounded-2xl p-8 text-center text-sm text-slate-400">Your inbox is empty.</div>`
          : state.inbox.map((msg) => `
              <div class="glass-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center ${msg.unread ? 'border-emerald-500/40' : ''}">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">${msg.unread ? '<span class="h-2 w-2 rounded-full bg-emerald-400"></span>' : ''}<h3 class="text-sm font-bold text-white">${escapeHtml(msg.title)}</h3></div>
                  <p class="text-xs text-slate-300"><span class="font-semibold text-slate-400">${escapeHtml(msg.sender)}:</span> ${escapeHtml(msg.body)}</p>
                  <p class="text-[11px] text-slate-500">${escapeHtml(msg.time)}</p>
                </div>
                <div class="flex items-center gap-2 self-end sm:self-center">
                  ${msg.eventId ? `<button data-action="open-inbox-event" data-id="${escapeHtml(msg.id)}" data-event="${escapeHtml(msg.eventId)}" type="button" class="rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-indigo-100">Open</button>` : ''}
                </div>
              </div>
            `).join('');
      }

      function renderDatabasePage() {
        const snaps = loadVaultSnapshots();
        document.getElementById('db-stat-events').textContent = state.events.length;
        document.getElementById('db-stat-regs').textContent = state.registrations.length;
        document.getElementById('db-stat-users').textContent = (state.users || []).length;
        document.getElementById('db-stat-feedback').textContent = state.feedback.length;
        document.getElementById('db-stat-snaps').textContent = snaps.length;

        const container = document.getElementById('list-db-snapshots');
        container.innerHTML = snaps.length === 0
          ? `<div class="col-span-full rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">No snapshots saved yet. Click "Save Checkpoint" or reset demo data to create an automatic backup.</div>`
          : snaps.map((s) => `
              <div class="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-4">
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="rounded-full border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">${escapeHtml(s.label)}</span>
                    <span class="text-[11px] text-slate-400">${escapeHtml(s.createdAt)}</span>
                  </div>
                  <p class="mt-2 text-xs text-slate-300">${s.counts.events} events · ${s.counts.registrations} passes · ${s.counts.users} users · ${s.counts.feedback} feedback</p>
                </div>
                <div class="flex gap-2">
                  <button data-action="restore-snapshot" data-id="${escapeHtml(s.id)}" type="button" class="flex-1 rounded-lg bg-emerald-500/20 border border-emerald-500/35 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30">Restore Data</button>
                  <button data-action="delete-snapshot" data-id="${escapeHtml(s.id)}" type="button" class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20">Delete</button>
                </div>
              </div>
            `).join('');
      }

      function renderProfilePage() {
        document.getElementById('prof-name').value = state.profile.name || '';
        document.getElementById('prof-email').value = state.profile.email || '';
        document.getElementById('prof-org').value = state.profile.org || '';
      }

      function renderAdminPage() {
        const taEvents = document.getElementById('tab-a-events');
        const taReg = document.getElementById('tab-a-registrations');
        const taAnalytics = document.getElementById('tab-a-analytics');
        const activeCls = 'rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition';
        const idleCls = 'rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition';

        taEvents.className = adminTab === 'events' ? activeCls : idleCls;
        taReg.className = adminTab === 'registrations' ? activeCls : idleCls;
        taAnalytics.className = adminTab === 'analytics' ? activeCls : idleCls;

        document.getElementById('subview-a-events').classList.toggle('hidden', adminTab !== 'events');
        document.getElementById('subview-a-registrations').classList.toggle('hidden', adminTab !== 'registrations');
        document.getElementById('subview-a-analytics').classList.toggle('hidden', adminTab !== 'analytics');

        const published = state.events.filter((e) => e.status === 'Published');
        const drafts = state.events.length - published.length;
        const confirmed = state.registrations.filter((r) => r.status === 'Confirmed').length;
        const waitlisted = state.registrations.filter((r) => r.status === 'Waitlisted').length;
        const checkedIn = state.registrations.filter((r) => r.checkedIn).length;
        const totalCap = published.reduce((sum, e) => sum + Number(e.capacity || 0), 0);
        const capPct = totalCap > 0 ? Math.min(100, Math.round((confirmed / totalCap) * 100)) : 0;

        document.getElementById('kpi-published').textContent = published.length;
        document.getElementById('kpi-drafts').textContent = `${drafts} draft${drafts === 1 ? '' : 's'}`;
        document.getElementById('kpi-registrations').textContent = state.registrations.length;
        document.getElementById('kpi-waitlist').textContent = `${waitlisted} waitlisted`;
        document.getElementById('kpi-checkedin').textContent = checkedIn;
        document.getElementById('kpi-capacity').textContent = `${capPct}%`;

        document.getElementById('list-a-events').innerHTML = state.events.map((ev) => {
          const counts = getEventCounts(ev.id);
          return `
            <div class="glass-card flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ev.status === 'Published' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : 'border-slate-600 bg-slate-800 text-slate-300'}">${escapeHtml(ev.status)}</span>
                    <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeColor(ev.category)}">${escapeHtml(ev.category)}</span>
                  </div>
                  <span class="text-xs font-medium text-slate-400">${counts.confirmed}/${ev.capacity} seats</span>
                </div>
                <h3 class="mt-2.5 text-lg font-bold text-white">${escapeHtml(ev.title)}</h3>
                <p class="text-xs text-indigo-300">${escapeHtml(ev.club)} · ${escapeHtml(ev.date)} · ${escapeHtml(ev.venue)}</p>
                <p class="mt-2 line-clamp-2 text-sm text-slate-300">${escapeHtml(ev.description)}</p>
              </div>
              <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                <button data-action="edit-event" data-id="${escapeHtml(ev.id)}" type="button" class="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Edit</button>
                <button data-action="post-update" data-id="${escapeHtml(ev.id)}" type="button" class="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">Post Update</button>
                <button data-action="toggle-publish" data-id="${escapeHtml(ev.id)}" type="button" class="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20">${ev.status === 'Published' ? 'Unpublish' : 'Publish'}</button>
                <button data-action="delete-event" data-id="${escapeHtml(ev.id)}" type="button" class="ml-auto rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20">Delete</button>
              </div>
            </div>
          `;
        }).join('');

        const selEvt = document.getElementById('select-a-reg-event');
        const prevVal = selEvt.value;
        selEvt.innerHTML = `<option value="All">All Events</option>` + state.events.map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.title)}</option>`).join('');
        if ([...selEvt.options].some((o) => o.value === prevVal)) selEvt.value = prevVal;

        const q = (document.getElementById('input-a-reg-search').value || '').trim().toLowerCase();
        const evtFilter = selEvt.value;
        const statusFilter = document.getElementById('select-a-reg-status').value;

        const filteredRegs = state.registrations.filter((r) => {
          const matchesQ = !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || r.passCode.toLowerCase().includes(q);
          const matchesEvt = evtFilter === 'All' || r.eventId === evtFilter;
          const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
          return matchesQ && matchesEvt && matchesStatus;
        });

        const tbody = document.getElementById('table-a-registrations');
        tbody.innerHTML = filteredRegs.length === 0
          ? `<tr><td colspan="6" class="px-4 py-8 text-center text-sm text-slate-400">No participant registrations match your filters.</td></tr>`
          : filteredRegs.map((r) => {
              const ev = state.events.find((e) => e.id === r.eventId);
              return `
                <tr class="hover:bg-slate-800/40">
                  <td class="px-4 py-3"><div class="font-semibold text-white">${escapeHtml(r.name)}</div><div class="text-xs text-slate-400">${escapeHtml(r.email)} · ${escapeHtml(r.org || 'General')}</div></td>
                  <td class="px-4 py-3 text-slate-300">${ev ? escapeHtml(ev.title) : 'Deleted Event'}</td>
                  <td class="px-4 py-3 font-mono text-xs text-indigo-300">${escapeHtml(r.passCode)}</td>
                  <td class="px-4 py-3"><span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${r.status === 'Confirmed' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : 'border-amber-400/30 bg-amber-500/15 text-amber-300'}">${escapeHtml(r.status)}</span></td>
                  <td class="px-4 py-3"><button data-action="toggle-checkin" data-id="${escapeHtml(r.id)}" type="button" class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${r.checkedIn ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-400'}">${r.checkedIn ? 'Checked In' : 'Check In'}</button></td>
                  <td class="px-4 py-3 text-right"><button data-action="cancel-reg" data-id="${escapeHtml(r.id)}" type="button" class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20">Remove</button></td>
                </tr>
              `;
            }).join('');

        if (adminTab === 'analytics') renderAnalyticsAndFeedback();
      }

      function renderAnalyticsAndFeedback() {
        const totalFb = state.feedback.length;
        const avgRating = totalFb ? (state.feedback.reduce((s, f) => s + Number(f.rating), 0) / totalFb).toFixed(1) : '0.0';
        const posCount = state.feedback.filter((f) => f.sentiment === 'Positive').length;
        const neuCount = state.feedback.filter((f) => f.sentiment === 'Neutral').length;
        const negCount = state.feedback.filter((f) => f.sentiment === 'Needs Improvement').length;

        document.getElementById('feedback-kpi-pills').innerHTML = `
          <span class="rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-amber-300">Avg Rating: ${avgRating} ★</span>
          <span class="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-emerald-300">${posCount} Positive</span>
          <span class="rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-slate-300">${neuCount} Neutral</span>
        `;

        document.getElementById('list-feedback-admin').innerHTML = state.feedback.map((f) => {
          const ev = state.events.find((e) => e.id === f.eventId);
          const badge = f.sentiment === 'Positive'
            ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
            : f.sentiment === 'Neutral'
              ? 'border-amber-400/30 bg-amber-500/15 text-amber-300'
              : 'border-rose-400/30 bg-rose-500/15 text-rose-300';
          return `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-white">${escapeHtml(f.author)} · ${'★'.repeat(f.rating)}</span>
                <span class="rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge}">${escapeHtml(f.sentiment)}</span>
              </div>
              <p class="mt-1 text-slate-300">${escapeHtml(f.comment)}</p>
              <p class="mt-1 text-[11px] text-slate-500">${ev ? escapeHtml(ev.title) : 'Event'} · ${escapeHtml(f.time)}</p>
            </div>
          `;
        }).join('');

        if (typeof Chart === 'undefined') return;
        const capCanvas = document.getElementById('chart-capacity');
        const catCanvas = document.getElementById('chart-category');
        const sentCanvas = document.getElementById('chart-sentiment');
        if (!capCanvas || !catCanvas || !sentCanvas) return;

        if (capacityChart) capacityChart.destroy();
        if (categoryChart) categoryChart.destroy();
        if (sentimentChart) sentimentChart.destroy();

        const labels = state.events.map((e) => e.title.length > 18 ? e.title.slice(0, 16) + '…' : e.title);
        capacityChart = new Chart(capCanvas, {
          type: 'bar',
          data: {
            labels,
            datasets: [
              { label: 'Confirmed', data: state.events.map((e) => getEventCounts(e.id).confirmed), backgroundColor: '#6366f1', borderRadius: 6 },
              { label: 'Capacity', data: state.events.map((e) => e.capacity), backgroundColor: 'rgba(148, 163, 184, 0.25)', borderRadius: 6 }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#cbd5e1' } } },
            scales: { x: { ticks: { color: '#94a3b8' }, grid: { display: false } }, y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true } }
          }
        });

        const catMap = {};
        state.registrations.forEach((r) => {
          const ev = state.events.find((e) => e.id === r.eventId);
          const c = ev ? ev.category : 'Other';
          catMap[c] = (catMap[c] || 0) + 1;
        });
        categoryChart = new Chart(catCanvas, {
          type: 'doughnut',
          data: { labels: Object.keys(catMap), datasets: [{ data: Object.values(catMap), backgroundColor: ['#6366f1', '#22d3ee', '#ec4899', '#10b981', '#f59e0b'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } } }
        });

        sentimentChart = new Chart(sentCanvas, {
          type: 'doughnut',
          data: {
            labels: ['Positive', 'Neutral', 'Needs Improvement'],
            datasets: [{ data: [posCount, neuCount, negCount], backgroundColor: ['#10b981', '#f59e0b', '#f43f5e'], borderWidth: 0 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } } }
        });
      }

      // ==================== 5. AI CHATBOT LOGIC ====================
      const chatHistory = [
        { role: 'bot', text: 'Hi! I am NexusAI. Ask me about open events, AI recommendations, QR passes, or automatic certificates!' }
      ];

      function renderChat() {
        const box = document.getElementById('chatbot-messages');
        box.innerHTML = chatHistory.map((m) => `
          <div class="flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[85%] rounded-xl px-3 py-2 ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'border border-slate-700/80 bg-slate-900/90 text-slate-200'}">
              ${escapeHtml(m.text)}
            </div>
          </div>
        `).join('');
        box.scrollTop = box.scrollHeight;
      }

      function handleChatPrompt(query) {
        const q = query.trim().toLowerCase();
        chatHistory.push({ role: 'user', text: query });
        let reply = '';
        const published = state.events.filter((e) => e.status === 'Published');

        if (q.includes('recommend') || q.includes('suggest') || q.includes('tech')) {
          const match = published.find((e) => state.interests.includes(e.category)) || published[0];
          reply = match
            ? `Based on your interests, I recommend "${match.title}" by ${match.club} on ${match.date} at ${match.venue}.`
            : 'No published events right now.';
        } else if (q.includes('certificate') || q.includes('cert')) {
          const unlocked = state.registrations.filter((r) => r.checkedIn).length;
          reply = `Certificates unlock automatically as soon as Admin Asmit checks in your QR pass at the event! Currently ${unlocked} certificate(s) are unlocked under "My Passes & Certs".`;
        } else if (q.includes('open') || q.includes('seat') || q.includes('available')) {
          const open = published.filter((e) => getEventCounts(e.id).confirmed < e.capacity);
          reply = open.length
            ? `There are ${open.length} events with open seats: ${open.map((e) => `${e.title} (${e.capacity - getEventCounts(e.id).confirmed} left)`).join(', ')}.`
            : 'All events are currently full, but Waitlist is open!';
        } else if (q.includes('admin') || q.includes('asmit')) {
          reply = 'Admin Tools are protected for Asmit Kumar (asmitkumar1130@gmail.com). Click "Admin Login" in the top right to manage events, scan QR passes, and view sentiment analytics.';
        } else {
          reply = `We currently have ${published.length} published events and ${state.registrations.length} total registrations. Try asking "Recommend a tech event", "Open seats?", or "How do I get my certificate?"`;
        }

        chatHistory.push({ role: 'bot', text: reply });
        renderChat();
      }

      // ==================== 6. MODALS & ACTIONS ====================
      function openAdminLoginModal() {
        document.getElementById('form-admin-login').reset();
        document.getElementById('admin-login-error').classList.add('hidden');
        openModal('modal-admin-login');
      }

      function openQrModal(regId) {
        const reg = state.registrations.find((r) => r.id === regId);
        if (!reg) return;
        const ev = state.events.find((e) => e.id === reg.eventId);
        activeQrData = { reg, ev };
        document.getElementById('qr-modal-status').textContent = reg.checkedIn ? 'Checked In · Verified' : reg.status;
        document.getElementById('qr-modal-event').textContent = ev ? ev.title : 'Campus Event';
        const metaEl = document.getElementById('qr-modal-meta');
        if (metaEl) metaEl.textContent = ev ? `${ev.date} · ${ev.time} · ${ev.venue}` : 'Campus Venue';
        document.getElementById('qr-modal-attendee').textContent = `${reg.name} · ${reg.email} (${reg.role})`;
        document.getElementById('qr-modal-svg').innerHTML = buildQrSvg(reg.passCode, 'h-36 w-36');
        document.getElementById('qr-modal-code').textContent = reg.passCode;
        openModal('modal-qr-pass');
      }

      function downloadQrTicketSvg() {
        if (!activeQrData) return;
        const { reg, ev } = activeQrData;
        const qrInner = buildQrSvg(reg.passCode, 'w-40 h-40');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300">
  <rect width="520" height="300" rx="20" fill="#090d16"/>
  <rect x="10" y="10" width="500" height="280" rx="16" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
  <text x="28" y="42" fill="#34d399" font-family="Inter,sans-serif" font-size="11" font-weight="700" letter-spacing="2">NEXUSEVENTS · VIP QR TICKET</text>
  <text x="28" y="74" fill="#ffffff" font-family="Inter,sans-serif" font-size="20" font-weight="800">${escapeHtml(ev ? ev.title.slice(0, 34) : 'Campus Event')}</text>
  <text x="28" y="98" fill="#94a3b8" font-family="Inter,sans-serif" font-size="12">${escapeHtml(ev ? `${ev.date} · ${ev.venue}` : '')}</text>
  <text x="28" y="142" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="12">Attendee: <tspan fill="#ffffff" font-weight="700">${escapeHtml(reg.name)}</tspan></text>
  <text x="28" y="164" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="12">Email: ${escapeHtml(reg.email)}</text>
  <text x="28" y="186" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="12">Tier: <tspan fill="#38bdf8" font-weight="700">${escapeHtml(reg.role)}</tspan></text>
  <text x="28" y="246" fill="#34d399" font-family="monospace" font-size="20" font-weight="800">${escapeHtml(reg.passCode)}</text>
  <text x="28" y="266" fill="#64748b" font-family="Inter,sans-serif" font-size="10">Present at venue gate for instant Admin check-in</text>
  <g transform="translate(345,75)">${qrInner}</g>
</svg>`;
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `NexusEvents-Ticket-${reg.passCode}.svg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast(`QR Ticket ${reg.passCode} downloaded!`, 'success');
      }

      function oneClickRegister(eventId) {
        const ev = state.events.find((item) => item.id === eventId);
        if (!ev) return;
        const userEmail = (state.profile.email || 'member@campus.edu').trim();
        const existing = state.registrations.find((r) => r.eventId === eventId && r.email.toLowerCase() === userEmail.toLowerCase());
        if (existing) {
          openQrModal(existing.id);
          showToast(`Already registered! Showing QR Ticket ${existing.passCode}.`, 'info');
          return;
        }
        const counts = getEventCounts(eventId);
        const status = counts.confirmed >= ev.capacity ? 'Waitlisted' : 'Confirmed';
        const passCode = generatePassCode(ev.title);
        const newReg = {
          id: 'reg-' + Date.now(),
          eventId,
          name: state.profile.name || 'Campus Member',
          email: userEmail,
          org: state.profile.org || 'Campus Club',
          role: state.profile.role || 'Attendee',
          notes: '1-Click Instant Registration',
          status,
          checkedIn: false,
          passCode,
          createdAt: new Date().toISOString()
        };
        state.registrations.unshift(newReg);
        state.inbox.unshift({
          id: 'msg-' + Date.now(),
          title: status === 'Confirmed' ? `1-Click Ticket Issued: ${ev.title}` : `Waitlisted: ${ev.title}`,
          sender: 'NexusEvents Engine',
          body: `Instant QR Ticket ${passCode} issued for ${newReg.name}.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unread: true,
          eventId
        });
        saveState();
        renderAll();
        if (status === 'Confirmed' && typeof confetti === 'function') confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
        showToast(status === 'Confirmed' ? `1-Click Success! QR Ticket ${passCode} ready.` : `Added to Waitlist (${passCode}).`, 'success');
        openQrModal(newReg.id);
      }

      function renderSmartSearch(rawQuery) {
        const box = document.getElementById('smart-search-results');
        if (!box) return;
        const q = (rawQuery || '').trim().toLowerCase();
        if (!q) { box.classList.add('hidden'); box.innerHTML = ''; return; }
        const published = state.events.filter((e) => e.status === 'Published');
        const matches = published.filter((ev) => {
          const counts = getEventCounts(ev.id);
          const isFull = counts.confirmed >= ev.capacity;
          const blob = `${ev.title} ${ev.venue} ${ev.club} ${ev.category} ${ev.description}`.toLowerCase();
          if (q === 'open' || q === 'open seats') return !isFull;
          if (q === 'trending') return (ev.hype || 0) >= 20;
          return blob.includes(q);
        }).slice(0, 4);

        box.classList.remove('hidden');
        box.innerHTML = matches.length === 0
          ? `<div class="col-span-full rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-400">No events matched "${escapeHtml(rawQuery)}". Try "workshop", "open", or "trending".</div>`
          : matches.map((ev) => `
              <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div class="min-w-0">
                  <p class="truncate text-xs font-bold text-white">${escapeHtml(ev.title)}</p>
                  <p class="truncate text-[11px] text-slate-400">${escapeHtml(ev.date)} · ${escapeHtml(ev.venue)} · ${escapeHtml(ev.category)}</p>
                </div>
                <div class="flex shrink-0 gap-1.5">
                  <button data-action="view-event" data-id="${escapeHtml(ev.id)}" type="button" class="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800">View</button>
                  <button data-action="one-click-register" data-id="${escapeHtml(ev.id)}" type="button" class="rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-400">⚡ 1-Click</button>
                </div>
              </div>
            `).join('');
      }

      function openCertModal(regId) {
        const reg = state.registrations.find((r) => r.id === regId);
        if (!reg) return;
        const ev = state.events.find((e) => e.id === reg.eventId);
        activeCertData = { reg, ev };
        document.getElementById('cert-name').textContent = reg.name;
        document.getElementById('cert-event').textContent = ev ? ev.title : 'Campus Event';
        document.getElementById('cert-meta').textContent = ev ? `${ev.club} · ${ev.date} · ${ev.venue}` : '';
        document.getElementById('cert-pass-id').textContent = reg.passCode;
        openModal('modal-certificate');
      }

      function downloadCertificateSvg() {
        if (!activeCertData) return;
        const { reg, ev } = activeCertData;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560">
  <rect width="900" height="560" fill="#090b14"/>
  <rect x="24" y="24" width="852" height="512" rx="20" fill="#11172a" stroke="#fbbf24" stroke-width="3"/>
  <text x="450" y="95" text-anchor="middle" fill="#fbbf24" font-family="Inter,sans-serif" font-size="16" font-weight="700" letter-spacing="4">NEXUSEVENTS · OFFICIAL CREDENTIAL</text>
  <text x="450" y="165" text-anchor="middle" fill="#ffffff" font-family="Inter,sans-serif" font-size="40" font-weight="800">Certificate of Participation</text>
  <text x="450" y="220" text-anchor="middle" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="18">Proudly presented to</text>
  <text x="450" y="275" text-anchor="middle" fill="#38bdf8" font-family="Inter,sans-serif" font-size="36" font-weight="800">${escapeHtml(reg.name)}</text>
  <text x="450" y="325" text-anchor="middle" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="18">for participating in</text>
  <text x="450" y="370" text-anchor="middle" fill="#a5b4fc" font-family="Inter,sans-serif" font-size="24" font-weight="700">${escapeHtml(ev ? ev.title : 'Campus Event')}</text>
  <text x="450" y="405" text-anchor="middle" fill="#94a3b8" font-family="Inter,sans-serif" font-size="15">${escapeHtml(ev ? `${ev.club} · ${ev.date} · ${ev.venue}` : '')}</text>
  <text x="80" y="485" fill="#ffffff" font-family="Inter,sans-serif" font-size="18" font-weight="700">Asmit Kumar</text>
  <text x="80" y="508" fill="#94a3b8" font-family="Inter,sans-serif" font-size="13">Lead Admin · NexusEvents</text>
  <text x="820" y="485" text-anchor="end" fill="#34d399" font-family="monospace" font-size="18" font-weight="700">${escapeHtml(reg.passCode)}</text>
  <text x="820" y="508" text-anchor="end" fill="#94a3b8" font-family="Inter,sans-serif" font-size="13">Verified Check-In</text>
</svg>`;
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reg.passCode}_certificate.svg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Certificate downloaded!', 'success');
      }

      function openFeedbackModal(regId) {
        const reg = state.registrations.find((r) => r.id === regId);
        if (!reg) return;
        const ev = state.events.find((e) => e.id === reg.eventId);
        document.getElementById('fb-event-id').value = reg.eventId;
        document.getElementById('fb-author').value = reg.name;
        document.getElementById('fb-event-name').textContent = ev ? ev.title : 'Campus Event';
        document.getElementById('form-feedback').reset();
        openModal('modal-feedback');
      }

      function openEventDetail(eventId) {
        const ev = state.events.find((e) => e.id === eventId);
        if (!ev) return;
        const counts = getEventCounts(ev.id);
        const isFull = counts.confirmed >= ev.capacity;

        document.getElementById('detail-badge-row').innerHTML = `
          <span class="rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getCategoryBadgeColor(ev.category)}">${escapeHtml(ev.category)}</span>
          <span class="rounded-full border px-2.5 py-0.5 text-xs font-semibold ${isFull ? 'border-amber-400/30 bg-amber-500/15 text-amber-300' : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'}">${isFull ? 'Waitlist Open' : 'Seats Available'}</span>
        `;
        document.getElementById('detail-title').textContent = ev.title;
        document.getElementById('detail-club').textContent = `Organised by ${ev.club}`;
        document.getElementById('detail-datetime').textContent = `${ev.date} · ${ev.time}`;
        document.getElementById('detail-venue').textContent = ev.venue;
        document.getElementById('detail-seats').textContent = `${counts.confirmed} / ${ev.capacity} registered (${counts.waitlisted} waitlisted)`;
        document.getElementById('detail-description').textContent = ev.description;

        document.getElementById('detail-agenda').innerHTML = (ev.agenda && ev.agenda.length)
          ? ev.agenda.map((a) => `<li class="flex items-center gap-2"><span class="h-1.5 w-1.5 rounded-full bg-indigo-400"></span><span>${escapeHtml(a)}</span></li>`).join('')
          : '<li class="text-slate-400">Schedule details will be announced soon.</li>';

        document.getElementById('detail-updates').innerHTML = (ev.updates && ev.updates.length)
          ? ev.updates.map((u) => `<div class="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3 text-xs text-cyan-100"><span class="font-bold">${escapeHtml(u.time)}:</span> ${escapeHtml(u.text)}</div>`).join('')
          : '<p class="text-xs text-slate-400">No announcements posted yet.</p>';

        document.getElementById('qna-event-id').value = ev.id;
        document.getElementById('detail-qna').innerHTML = (ev.qna && ev.qna.length)
          ? ev.qna.map((item) => `<div class="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-xs"><p class="font-semibold text-slate-200">Q: ${escapeHtml(item.question)}</p><p class="mt-1 text-indigo-300">${item.answer ? 'A: ' + escapeHtml(item.answer) : 'Pending organiser reply...'}</p></div>`).join('')
          : '<p class="text-xs text-slate-400">No questions yet. Ask one below!</p>';

        const regBtn = document.getElementById('btn-detail-register');
        regBtn.textContent = isFull ? 'Join Waitlist' : 'Register Now';
        regBtn.onclick = () => { closeModal('modal-event-detail'); openRegisterModal(ev.id); };
        openModal('modal-event-detail');
      }

      function openRegisterModal(eventId) {
        const ev = state.events.find((e) => e.id === eventId);
        if (!ev) return;
        const counts = getEventCounts(ev.id);
        const isFull = counts.confirmed >= ev.capacity;
        document.getElementById('reg-event-id').value = ev.id;
        document.getElementById('reg-event-subtitle').textContent = `${ev.title} · ${isFull ? 'Event full — you will be placed on the Waitlist' : `${ev.capacity - counts.confirmed} seats remaining`}`;
        document.getElementById('form-register').reset();
        document.getElementById('reg-name').value = state.profile.name !== 'Campus Member' ? state.profile.name : '';
        document.getElementById('reg-email').value = state.profile.email !== 'member@campus.edu' ? state.profile.email : '';
        document.getElementById('reg-org').value = state.profile.org || '';
        openModal('modal-register');
      }

      function openEventForm(eventId = null) {
        const form = document.getElementById('form-event');
        form.reset();
        if (eventId) {
          const ev = state.events.find((e) => e.id === eventId);
          if (!ev) return;
          document.getElementById('event-form-title').textContent = 'Edit Event';
          document.getElementById('ef-id').value = ev.id;
          document.getElementById('ef-title').value = ev.title;
          document.getElementById('ef-category').value = ev.category;
          document.getElementById('ef-club').value = ev.club;
          document.getElementById('ef-date').value = ev.date;
          document.getElementById('ef-time').value = ev.time;
          document.getElementById('ef-capacity').value = ev.capacity;
          document.getElementById('ef-venue').value = ev.venue;
          document.getElementById('ef-status').value = ev.status;
          document.getElementById('ef-description').value = ev.description;
          document.getElementById('ef-agenda').value = (ev.agenda || []).join('\n');
        } else {
          document.getElementById('event-form-title').textContent = 'Create New Event';
          document.getElementById('ef-id').value = '';
          document.getElementById('ef-date').value = '2026-12-24';
        }
        openModal('modal-event-form');
      }

      function openUpdateModal(eventId) {
        const ev = state.events.find((e) => e.id === eventId);
        if (!ev) return;
        document.getElementById('upd-event-id').value = ev.id;
        document.getElementById('update-event-name').textContent = ev.title;
        document.getElementById('upd-message').value = '';
        openModal('modal-update');
      }

      function openModal(id) {
        const m = document.getElementById(id);
        m.classList.remove('hidden');
        m.classList.add('flex');
      }

      function closeModal(id) {
        const m = document.getElementById(id);
        m.classList.add('hidden');
        m.classList.remove('flex');
      }

      function cancelRegistration(regId) {
        const idx = state.registrations.findIndex((r) => r.id === regId);
        if (idx === -1) return;
        const removed = state.registrations[idx];
        state.registrations.splice(idx, 1);
        if (removed.status === 'Confirmed') {
          const nextWaitlist = state.registrations.find((r) => r.eventId === removed.eventId && r.status === 'Waitlisted');
          if (nextWaitlist) {
            nextWaitlist.status = 'Confirmed';
            state.inbox.unshift({
              id: 'msg-' + Date.now(), title: 'Waitlist Promotion!', sender: 'NexusEvents Engine',
              body: `${nextWaitlist.name} has been promoted from Waitlist to Confirmed.`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), unread: true, eventId: removed.eventId
            });
            showToast(`Pass cancelled. ${nextWaitlist.name} promoted from Waitlist!`, 'info');
          } else {
            showToast('Registration cancelled.', 'info');
          }
        } else {
          showToast('Waitlist entry removed.', 'info');
        }
        saveState();
        renderAll();
      }

      function exportCSV() {
        const headers = ['Pass ID', 'Participant Name', 'Email', 'Club/Dept', 'Pass Type', 'Event', 'Status', 'Checked In'];
        const rows = state.registrations.map((r) => {
          const ev = state.events.find((e) => e.id === r.eventId);
          return [r.passCode, r.name, r.email, r.org || '', r.role, ev ? ev.title : 'Deleted Event', r.status, r.checkedIn ? 'Yes' : 'No']
            .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
        });
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'nexusevents_roster.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Participant roster exported as CSV!', 'success');
      }

      // ==================== 7. EVENT LISTENERS ====================
      document.getElementById('btn-mobile-sidebar').addEventListener('click', () => {
        const sb = document.getElementById('workspace-sidebar');
        const isHidden = sb.classList.contains('hidden');
        if (isHidden) { sb.classList.remove('hidden'); sb.classList.add('flex', 'bg-slate-950/95'); }
        else { sb.classList.add('hidden'); sb.classList.remove('flex', 'bg-slate-950/95'); }
      });

      document.getElementById('btn-top-inbox').addEventListener('click', () => navigateTo('inbox'));
      document.getElementById('btn-top-new-event').addEventListener('click', () => {
        if (isAdminAuthenticated()) { navigateTo('admin'); openEventForm(); }
        else { openAdminLoginModal(); }
      });
      document.getElementById('btn-top-auth').addEventListener('click', () => {
        if (isAdminAuthenticated()) {
          setAdminAuthenticated(false);
          if (activePage === 'admin') activePage = 'overview';
          renderAll();
          showToast('Signed out of Admin session.', 'info');
        } else {
          openAdminLoginModal();
        }
      });
      document.getElementById('btn-admin-logout').addEventListener('click', () => {
        setAdminAuthenticated(false);
        activePage = 'overview';
        renderAll();
        showToast('Admin session locked.', 'info');
      });
      document.getElementById('btn-toggle-pw').addEventListener('click', () => {
        const pwInput = document.getElementById('admin-password');
        pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
      });

      document.getElementById('form-admin-login').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('admin-email').value.trim().toLowerCase();
        const pass = document.getElementById('admin-password').value;
        const errEl = document.getElementById('admin-login-error');
        const card = document.getElementById('admin-login-card');
        if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
          setAdminAuthenticated(true);
          closeModal('modal-admin-login');
          activePage = 'admin';
          renderAll();
          showToast('Welcome back, Asmit! Admin Tools unlocked.', 'success');
        } else {
          errEl.textContent = 'Invalid Gmail or password. Access is restricted to Asmit.';
          errEl.classList.remove('hidden');
          card.classList.remove('animate-shake');
          void card.offsetWidth;
          card.classList.add('animate-shake');
        }
      });

      document.getElementById('form-quick-checkin').addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('input-quick-pass').value.trim().toUpperCase();
        if (!code) return;
        const box = document.getElementById('gate-scan-result');
        const reg = state.registrations.find((r) => r.passCode.toUpperCase() === code);
        box.classList.remove('hidden');
        if (!reg) {
          box.className = 'rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200';
          box.textContent = `ACCESS DENIED: Pass ID "${code}" not found.`;
          return;
        }
        reg.checkedIn = true;
        saveState();
        document.getElementById('input-quick-pass').value = '';
        renderAll();
        box.className = 'rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200';
        box.textContent = `ACCESS GRANTED: ${reg.name} (${reg.passCode}) checked in! Automatic certificate unlocked.`;
        showToast(`Verified & Checked In: ${reg.name}`, 'success');
      });

      document.getElementById('form-feedback').addEventListener('submit', (e) => {
        e.preventDefault();
        const eventId = document.getElementById('fb-event-id').value;
        const author = document.getElementById('fb-author').value || 'Participant';
        const rating = parseInt(document.getElementById('fb-rating').value, 10) || 5;
        const comment = document.getElementById('fb-comment').value.trim();
        const sentiment = analyzeSentiment(rating, comment);
        state.feedback.unshift({
          id: 'fb-' + Date.now(), eventId, author, rating, comment, sentiment,
          time: new Date().toLocaleDateString()
        });
        saveState();
        closeModal('modal-feedback');
        renderAll();
        showToast(`Feedback submitted (${sentiment} sentiment)!`, 'success');
      });

      document.getElementById('btn-chatbot-toggle').addEventListener('click', () => {
        const panel = document.getElementById('chatbot-panel');
        const isHidden = panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !isHidden);
        panel.classList.toggle('flex', isHidden);
        if (isHidden) renderChat();
      });
      document.getElementById('btn-chatbot-close').addEventListener('click', () => {
        const panel = document.getElementById('chatbot-panel');
        panel.classList.add('hidden');
        panel.classList.remove('flex');
      });
      document.getElementById('form-chatbot').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('input-chatbot');
        const val = input.value.trim();
        if (!val) return;
        input.value = '';
        handleChatPrompt(val);
      });

      document.getElementById('form-ask-question').addEventListener('submit', (e) => {
        e.preventDefault();
        const evId = document.getElementById('qna-event-id').value;
        const text = document.getElementById('qna-input').value.trim();
        const ev = state.events.find((item) => item.id === evId);
        if (!ev || !text) return;
        ev.qna = ev.qna || [];
        ev.qna.push({ id: 'q-' + Date.now(), question: text, answer: '' });
        saveState();
        document.getElementById('qna-input').value = '';
        openEventDetail(evId);
        showToast('Question submitted to organiser!', 'success');
      });

      document.getElementById('btn-open-idea-modal').addEventListener('click', () => {
        document.getElementById('form-idea').reset();
        openModal('modal-idea');
      });

      document.getElementById('form-idea').addEventListener('submit', (e) => {
        e.preventDefault();
        state.ideas.unshift({
          id: 'idea-' + Date.now(),
          title: document.getElementById('idea-title').value.trim(),
          author: document.getElementById('idea-author').value.trim(),
          desc: document.getElementById('idea-desc').value.trim(),
          votes: 1, status: 'Under Review'
        });
        saveState();
        closeModal('modal-idea');
        renderAll();
        showToast('Event idea submitted!', 'success');
      });

      document.getElementById('btn-mark-all-read').addEventListener('click', () => {
        state.inbox.forEach((m) => { m.unread = false; });
        saveState();
        renderAll();
        showToast('All inbox alerts marked as read.', 'info');
      });

      document.getElementById('form-profile').addEventListener('submit', (e) => {
        e.preventDefault();
        state.profile = {
          name: document.getElementById('prof-name').value.trim() || 'Campus Member',
          email: document.getElementById('prof-email').value.trim() || 'member@campus.edu',
          org: document.getElementById('prof-org').value.trim()
        };
        saveState();
        renderAll();
        showToast('Profile saved!', 'success');
      });

      document.getElementById('btn-filter-saved').addEventListener('click', () => {
        filterSavedOnly = !filterSavedOnly;
        renderEventsPage();
        if (typeof lucide !== 'undefined') lucide.createIcons();
      });
      document.getElementById('btn-clear-club-filter').addEventListener('click', () => {
        filterClub = '';
        renderEventsPage();
        if (typeof lucide !== 'undefined') lucide.createIcons();
      });

      document.getElementById('tab-a-events').addEventListener('click', () => { adminTab = 'events'; renderAll(); });
      document.getElementById('tab-a-registrations').addEventListener('click', () => { adminTab = 'registrations'; renderAll(); });
      document.getElementById('tab-a-analytics').addEventListener('click', () => { adminTab = 'analytics'; renderAll(); });

      document.getElementById('btn-toggle-3d').addEventListener('click', () => {
        anim3DEnabled = !anim3DEnabled;
        document.getElementById('label-3d-state').textContent = anim3DEnabled ? '3D Run: On' : '3D Run: Paused';
      });

      document.getElementById('btn-cycle-theme').addEventListener('click', () => {
        const order = ['obsidian', 'emerald', 'cobalt'];
        const next = order[(order.indexOf(state.theme || 'obsidian') + 1) % order.length];
        applyTheme(next);
        showToast(`Theme switched to ${THEME_CONFIG[next].label} Pro!`, 'info');
      });

      document.getElementById('btn-top-user-auth').addEventListener('click', () => openModal('modal-user-auth'));
      document.getElementById('btn-close-user-auth').addEventListener('click', () => closeModal('modal-user-auth'));
      document.getElementById('tab-user-register').addEventListener('click', () => {
        document.getElementById('form-user-register').classList.remove('hidden');
        document.getElementById('form-user-signin').classList.add('hidden');
        document.getElementById('tab-user-register').className = 'rounded-lg bg-emerald-500/20 py-1.5 text-xs font-bold text-emerald-300';
        document.getElementById('tab-user-signin').className = 'rounded-lg py-1.5 text-xs font-semibold text-slate-400 hover:text-white';
      });
      document.getElementById('tab-user-signin').addEventListener('click', () => {
        document.getElementById('form-user-register').classList.add('hidden');
        document.getElementById('form-user-signin').classList.remove('hidden');
        document.getElementById('tab-user-signin').className = 'rounded-lg bg-indigo-500/20 py-1.5 text-xs font-bold text-indigo-300';
        document.getElementById('tab-user-register').className = 'rounded-lg py-1.5 text-xs font-semibold text-slate-400 hover:text-white';
      });

      document.getElementById('form-user-register').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('ureg-name').value.trim();
        const email = document.getElementById('ureg-email').value.trim().toLowerCase();
        const org = document.getElementById('ureg-dept').value.trim();
        const role = document.getElementById('ureg-role').value;
        const pass = document.getElementById('ureg-pass').value;
        state.users = state.users.filter((u) => u.email !== email);
        state.users.push({ name, email, org, role, pass });
        state.profile = { name, email, org, role };
        saveState();
        closeModal('modal-user-auth');
        renderAll();
        if (typeof confetti === 'function') confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
        showToast(`Account created! Signed in as ${name}. 1-Click Registration ready.`, 'success');
      });

      document.getElementById('form-user-signin').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('usign-email').value.trim().toLowerCase();
        const pass = document.getElementById('usign-pass').value;
        const errEl = document.getElementById('user-signin-error');
        const user = state.users.find((u) => u.email === email && u.pass === pass);
        if (!user) {
          errEl.textContent = 'Invalid email or password. Register a new account first if needed.';
          errEl.classList.remove('hidden');
          return;
        }
        errEl.classList.add('hidden');
        state.profile = { name: user.name, email: user.email, org: user.org, role: user.role };
        saveState();
        closeModal('modal-user-auth');
        renderAll();
        showToast(`Welcome back, ${user.name}!`, 'success');
      });

      document.getElementById('input-smart-search').addEventListener('input', (e) => renderSmartSearch(e.target.value));
      document.getElementById('btn-smart-go').addEventListener('click', () => {
        const val = document.getElementById('input-smart-search').value;
        document.getElementById('input-p-search').value = val;
        navigateTo('events');
      });
      document.getElementById('btn-download-qr-ticket').addEventListener('click', downloadQrTicketSvg);

      document.getElementById('btn-reset-demo').addEventListener('click', () => {
        openConfirm('Reset Demo Data', 'A Pre-Reset Backup Snapshot will be saved to your Database Vault before restoring demo data. Continue?', () => {
          createDatabaseSnapshot('Pre-Reset Auto Backup');
          state = {
            events: JSON.parse(JSON.stringify(DEFAULT_EVENTS)),
            registrations: JSON.parse(JSON.stringify(DEFAULT_REGISTRATIONS)),
            savedIds: ['evt-1', 'evt-3'],
            ideas: JSON.parse(JSON.stringify(DEFAULT_IDEAS)),
            inbox: JSON.parse(JSON.stringify(DEFAULT_INBOX)),
            feedback: JSON.parse(JSON.stringify(DEFAULT_FEEDBACK)),
            interests: ['Tech & Hackathon', 'Workshop'],
            profile: { name: 'Campus Member', email: 'member@campus.edu', org: 'CSE · Tech Club' }
          };
          filterSavedOnly = false;
          filterClub = '';
          saveState();
          renderAll();
          showToast('Demo data restored! Pre-reset backup saved in Database Vault.', 'success');
        });
      });

      ['input-p-search', 'select-p-category', 'select-p-availability'].forEach((id) => {
        document.getElementById(id).addEventListener('input', () => { renderEventsPage(); if (typeof lucide !== 'undefined') lucide.createIcons(); });
      });
      document.getElementById('input-p-email-filter').addEventListener('input', renderRegistrationsPage);
      ['input-a-reg-search', 'select-a-reg-event', 'select-a-reg-status'].forEach((id) => {
        document.getElementById(id).addEventListener('input', renderAdminPage);
      });

      document.getElementById('btn-open-create-event').addEventListener('click', () => openEventForm());
      document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
      document.getElementById('btn-db-checkpoint').addEventListener('click', () => {
        createDatabaseSnapshot('Manual Checkpoint');
        renderAll();
        showToast('Database checkpoint saved to Vault!', 'success');
      });
      document.getElementById('btn-db-export').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), state, snapshots: loadVaultSnapshots() }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'nexusevents_database_backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Full JSON database exported!', 'success');
      });
      document.getElementById('input-db-import').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            const nextState = parsed.state || parsed;
            if (Array.isArray(nextState.events) && Array.isArray(nextState.registrations)) {
              createDatabaseSnapshot('Pre-Import Auto Backup');
              state = nextState;
              saveState();
              renderAll();
              showToast('Database imported & restored!', 'success');
            } else {
              showToast('Invalid database JSON format.', 'error');
            }
          } catch (err) {
            showToast('Could not parse JSON file.', 'error');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });
      document.getElementById('btn-download-cert').addEventListener('click', downloadCertificateSvg);

      document.getElementById('btn-close-qr').addEventListener('click', () => closeModal('modal-qr-pass'));
      document.getElementById('btn-close-cert').addEventListener('click', () => closeModal('modal-certificate'));
      document.getElementById('btn-close-feedback').addEventListener('click', () => closeModal('modal-feedback'));
      document.getElementById('btn-cancel-feedback').addEventListener('click', () => closeModal('modal-feedback'));
      document.getElementById('btn-close-admin-login').addEventListener('click', () => closeModal('modal-admin-login'));
      document.getElementById('btn-cancel-admin-login').addEventListener('click', () => closeModal('modal-admin-login'));
      document.getElementById('btn-close-idea').addEventListener('click', () => closeModal('modal-idea'));
      document.getElementById('btn-cancel-idea').addEventListener('click', () => closeModal('modal-idea'));
      document.getElementById('btn-close-detail').addEventListener('click', () => closeModal('modal-event-detail'));
      document.getElementById('btn-detail-close-footer').addEventListener('click', () => closeModal('modal-event-detail'));
      document.getElementById('btn-close-register').addEventListener('click', () => closeModal('modal-register'));
      document.getElementById('btn-cancel-register').addEventListener('click', () => closeModal('modal-register'));
      document.getElementById('btn-close-event-form').addEventListener('click', () => closeModal('modal-event-form'));
      document.getElementById('btn-cancel-event-form').addEventListener('click', () => closeModal('modal-event-form'));
      document.getElementById('btn-close-update').addEventListener('click', () => closeModal('modal-update'));
      document.getElementById('btn-cancel-update').addEventListener('click', () => closeModal('modal-update'));
      document.getElementById('btn-confirm-no').addEventListener('click', closeConfirm);
      document.getElementById('btn-confirm-yes').addEventListener('click', () => { if (confirmCallback) confirmCallback(); closeConfirm(); });

      document.getElementById('form-register').addEventListener('submit', (e) => {
        e.preventDefault();
        const eventId = document.getElementById('reg-event-id').value;
        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const org = document.getElementById('reg-org').value.trim();
        const role = document.getElementById('reg-role').value;
        const notes = document.getElementById('reg-notes').value.trim();
        const ev = state.events.find((item) => item.id === eventId);
        if (!ev) return;
        if (state.registrations.some((r) => r.eventId === eventId && r.email.toLowerCase() === email.toLowerCase())) {
          showToast('This email is already registered for this event.', 'error');
          return;
        }
        const counts = getEventCounts(eventId);
        const status = counts.confirmed >= ev.capacity ? 'Waitlisted' : 'Confirmed';
        const passCode = generatePassCode(ev.title);
        state.registrations.unshift({
          id: 'reg-' + Date.now(), eventId, name, email, org, role, notes, status,
          checkedIn: false, passCode, createdAt: new Date().toISOString()
        });
        state.inbox.unshift({
          id: 'msg-' + Date.now(),
          title: status === 'Confirmed' ? `Pass Issued: ${ev.title}` : `Waitlisted: ${ev.title}`,
          sender: 'NexusEvents Engine',
          body: `Pass ${passCode} issued for ${name}.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), unread: true, eventId
        });
        saveState();
        closeModal('modal-register');
        activePage = 'registrations';
        renderAll();
        if (status === 'Confirmed' && typeof confetti === 'function') confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
        showToast(status === 'Confirmed' ? `Registered! Pass ${passCode} issued.` : `Added to Waitlist (${passCode}).`, 'success');
      });

      document.getElementById('form-event').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('ef-id').value;
        const payload = {
          title: document.getElementById('ef-title').value.trim(),
          category: document.getElementById('ef-category').value,
          club: document.getElementById('ef-club').value.trim(),
          date: document.getElementById('ef-date').value,
          time: document.getElementById('ef-time').value.trim(),
          capacity: Math.max(1, parseInt(document.getElementById('ef-capacity').value, 10) || 50),
          venue: document.getElementById('ef-venue').value.trim(),
          status: document.getElementById('ef-status').value,
          description: document.getElementById('ef-description').value.trim(),
          agenda: document.getElementById('ef-agenda').value.split('\n').map((s) => s.trim()).filter(Boolean)
        };
        if (id) {
          const ev = state.events.find((item) => item.id === id);
          if (ev) Object.assign(ev, payload);
          showToast('Event updated successfully.', 'success');
        } else {
          state.events.unshift({ id: 'evt-' + Date.now(), ...payload, hype: 1, updates: [], qna: [] });
          showToast('New event created!', 'success');
        }
        saveState();
        closeModal('modal-event-form');
        renderAll();
      });

      document.getElementById('form-update').addEventListener('submit', (e) => {
        e.preventDefault();
        const eventId = document.getElementById('upd-event-id').value;
        const text = document.getElementById('upd-message').value.trim();
        const ev = state.events.find((item) => item.id === eventId);
        if (!ev || !text) return;
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        ev.updates = ev.updates || [];
        ev.updates.push({ id: 'u-' + Date.now(), time: timeStr, text });
        state.inbox.unshift({ id: 'msg-' + Date.now(), title: `Live Update: ${ev.title}`, sender: 'Admin Asmit', body: text, time: timeStr, unread: true, eventId });
        saveState();
        closeModal('modal-update');
        renderAll();
        showToast('Live update broadcast to participants & Inbox!', 'success');
      });

      document.addEventListener('click', (e) => {
        const smartChip = e.target.closest('[data-smart-chip]');
        if (smartChip) {
          const val = smartChip.getAttribute('data-smart-chip');
          document.getElementById('input-smart-search').value = val;
          renderSmartSearch(val);
          return;
        }

        const discChip = e.target.closest('[data-discovery]');
        if (discChip) {
          discoveryMode = discChip.getAttribute('data-discovery') || 'all';
          renderEventsPage();
          if (typeof lucide !== 'undefined') lucide.createIcons();
          return;
        }

        const chip = e.target.closest('[data-chat-chip]');
        if (chip) { handleChatPrompt(chip.getAttribute('data-chat-chip')); return; }

        const navBtn = e.target.closest('[data-nav]');
        if (navBtn) { navigateTo(navBtn.getAttribute('data-nav')); return; }

        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');

        if (action === 'toggle-interest') {
          const tag = btn.getAttribute('data-tag');
          state.interests = state.interests.includes(tag) ? state.interests.filter((t) => t !== tag) : [...state.interests, tag];
          saveState();
          renderAll();
        } else if (action === 'open-qr') { openQrModal(id); }
        else if (action === 'open-cert') { openCertModal(id); }
        else if (action === 'open-feedback') { openFeedbackModal(id); }
        else if (action === 'view-event') { openEventDetail(id); }
        else if (action === 'open-register') { openRegisterModal(id); }
        else if (action === 'one-click-register') { oneClickRegister(id); }
        else if (action === 'toggle-save') {
          state.savedIds = state.savedIds.includes(id) ? state.savedIds.filter((s) => s !== id) : [...state.savedIds, id];
          saveState(); renderAll();
        } else if (action === 'upvote-hype') {
          const ev = state.events.find((item) => item.id === id);
          if (ev) { ev.hype = (ev.hype || 0) + 1; saveState(); renderAll(); }
        } else if (action === 'filter-club') {
          filterClub = btn.getAttribute('data-club') || ''; activePage = 'events'; renderAll();
        } else if (action === 'toggle-faq') {
          const ans = document.getElementById(`faq-ans-${btn.getAttribute('data-idx')}`);
          if (ans) ans.classList.toggle('hidden');
        } else if (action === 'vote-idea') {
          const idea = state.ideas.find((i) => i.id === id);
          if (idea) { idea.votes += 1; saveState(); renderAll(); }
        } else if (action === 'approve-idea') {
          const idea = state.ideas.find((i) => i.id === id);
          if (idea) { idea.status = idea.status === 'Approved' ? 'Under Review' : 'Approved'; saveState(); renderAll(); }
        } else if (action === 'open-inbox-event') {
          const msg = state.inbox.find((m) => m.id === id);
          if (msg) msg.unread = false;
          saveState(); renderAll(); openEventDetail(btn.getAttribute('data-event'));
        } else if (action === 'copy-pass') {
          const code = btn.getAttribute('data-code');
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => {});
          showToast(`Pass ID ${code} copied!`, 'success');
        } else if (action === 'cancel-reg') {
          openConfirm('Cancel Registration', 'Remove this participant registration?', () => cancelRegistration(id));
        } else if (action === 'edit-event') { openEventForm(id); }
        else if (action === 'post-update') { openUpdateModal(id); }
        else if (action === 'toggle-publish') {
          const ev = state.events.find((item) => item.id === id);
          if (ev) { ev.status = ev.status === 'Published' ? 'Draft' : 'Published'; saveState(); renderAll(); }
        } else if (action === 'delete-event') {
          openConfirm('Delete Event', 'Delete this event and all its registrations?', () => {
            state.events = state.events.filter((item) => item.id !== id);
            state.registrations = state.registrations.filter((r) => r.eventId !== id);
            saveState(); renderAll();
          });
        } else if (action === 'restore-snapshot') {
          const snap = loadVaultSnapshots().find((s) => s.id === id);
          if (snap && snap.payload) {
            state = JSON.parse(JSON.stringify(snap.payload));
            saveState();
            renderAll();
            showToast(`Restored snapshot: ${snap.label}!`, 'success');
          }
        } else if (action === 'delete-snapshot') {
          const remaining = loadVaultSnapshots().filter((s) => s.id !== id);
          saveVaultSnapshots(remaining);
          renderAll();
          showToast('Snapshot deleted from Vault.', 'info');
        } else if (action === 'toggle-checkin') {
          const reg = state.registrations.find((r) => r.id === id);
          if (reg) {
            reg.checkedIn = !reg.checkedIn;
            saveState(); renderAll();
            showToast(reg.checkedIn ? `${reg.name} checked in! Certificate unlocked.` : `Check-in reverted.`, 'success');
          }
        }
      });

      // ==================== 8. INIT ====================
      initDatabase();
      init3DBackground();
      applyTheme(state.theme || 'obsidian');
      updateCountdown();
      setInterval(updateCountdown, 1000);
      renderAll();
    })();
