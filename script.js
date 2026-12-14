document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Custom Cursor ---
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
        requestAnimationFrame(animateRing);
    }
    animateRing();

    function attachCursorEffects() {
        const hoverTargets = document.querySelectorAll('a, button, .os-window, .skill-block');
        hoverTargets.forEach(target => {
            target.addEventListener('mouseenter', () => {
                ring.classList.add('active');
                ring.textContent = 'VIEW';
                if(target.classList.contains('btn-primary') || target.classList.contains('btn-command') || target.classList.contains('btn-view')) {
                    ring.textContent = 'EXEC';
                }
                if(target.tagName === 'A' && target.href && target.href.startsWith('mailto')) {
                    ring.textContent = 'SEND';
                }
            });
            target.addEventListener('mouseleave', () => {
                ring.classList.remove('active');
                ring.textContent = '';
            });
        });
    }

    // --- 2. Magnetic Buttons ---
    function attachMagnetics() {
        const magnetics = document.querySelectorAll('.magnetic');
        magnetics.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0)';
                btn.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
            });
            btn.addEventListener('mouseenter', () => {
                btn.style.transition = 'none';
            });
        });
    }

    // --- 3. Scroll Reveals ---
    let observer;
    function initScrollReveal() {
        if (observer) observer.disconnect(); // Disconnect old observer if re-running
        
        observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    }

    // --- 4. Command Palette ---
    const cmdOverlay = document.getElementById('cmd-overlay');
    const cmdTrigger = document.getElementById('cmd-trigger');
    const cmdInput = document.getElementById('cmd-input');
    const cmdResults = document.getElementById('cmd-results');

    function toggleCmd() {
        cmdOverlay.classList.toggle('active');
        if (cmdOverlay.classList.contains('active')) {
            cmdInput.focus();
        } else {
            cmdInput.value = '';
            filterCommands('');
        }
    }

    cmdTrigger.addEventListener('click', toggleCmd);
    cmdOverlay.addEventListener('click', (e) => {
        if (e.target === cmdOverlay) toggleCmd();
    });

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            toggleCmd();
        }
        if (e.key === 'Escape' && cmdOverlay.classList.contains('active')) {
            toggleCmd();
        }
    });

    cmdInput.addEventListener('input', (e) => filterCommands(e.target.value.toLowerCase()));

    function filterCommands(query) {
        const items = cmdResults.querySelectorAll('li');
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(query) ? 'flex' : 'none';
        });
    }

    cmdResults.querySelectorAll('li').forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            document.querySelector(target).scrollIntoView({ behavior: 'smooth' });
            toggleCmd();
            updateTopBar(target.substring(1));
        });
    });

    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        let current = 'root';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= sectionTop - 300) {
                current = section.getAttribute('id');
            }
        });
        updateTopBar(current);
    });

    function updateTopBar(section) {
        document.getElementById('current-section').textContent = section;
    }

    // --- 5. Boot Sequence Animation ---
    const bootLines = document.querySelectorAll('.boot-line');
    const heroContent = document.querySelector('.hero-content');

    async function runBootSequence() {
        for (let i = 0; i < bootLines.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 600));
            bootLines[i].classList.add('visible');
        }
        await new Promise(resolve => setTimeout(resolve, 800));
        heroContent.classList.add('visible');
    }

    // --- 6. Dynamic Project Loading ---
    async function loadProjects() {
        try {
            const response = await fetch('projects.json');
            const projects = await response.json();
            const container = document.getElementById('projects-container');

            let html = '';
            projects.forEach(project => {
                const featuredClass = project.featured ? 'featured' : '';
                const statusHtml = project.featured ? '<span class="window-status">● ACTIVE</span>' : '';

                // --- Build action buttons ---
                let actionsHtml = '';

                // Source / GitHub button (always shown if a link exists)
                if (project.link) {
                    actionsHtml += `<a href="${project.link}" target="_blank" rel="noopener" class="btn-view magnetic">VIEW_SOURCE</a>`;
                }

                // Demo button — render ONLY if url OR text is present (both null = hidden)
                const demoUrl = project.demoUrl || null;
                const demoText = project.demoText || null;
                if (demoUrl || demoText) {
                    const href = demoUrl || '#';
                    const label = demoText || 'VIEW_DEMO';
                    actionsHtml += `<a href="${href}" target="_blank" rel="noopener" class="btn-demo magnetic">${label}</a>`;
                }

                html += `
                    <div class="os-window ${featuredClass} reveal">
                        <div class="window-header">
                            <div class="window-dots">
                                <span class="dot blue"></span>
                                <span class="dot violet"></span>
                                <span class="dot white"></span>
                            </div>
                            <span class="window-title">${project.filename}</span>
                            ${statusHtml}
                        </div>
                        <div class="window-body">
                            <h3>${project.title}</h3>
                            <p class="project-tag">${project.tag}</p>
                            <p>${project.description}</p>
                            <div class="tech-stack">
                                ${project.tech.map(t => `<span>${t}</span>`).join('')}
                            </div>
                            <div class="project-actions">${actionsHtml}</div>
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;

            // Re-attach interactions to the freshly injected nodes
            attachCursorEffects();
            attachMagnetics();
            initScrollReveal();

        } catch (error) {
            console.error('Failed to load projects:', error);
            document.getElementById('projects-container').innerHTML =
                '<p style="color:red; font-family: var(--font-mono);">Error: Failed to fetch projects.json</p>';
        }
    }

    // --- Initialize Everything ---
    attachCursorEffects();
    attachMagnetics();
    initScrollReveal();
    runBootSequence();
    loadProjects(); // Fetch and render projects
});
