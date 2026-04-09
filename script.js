/* =========================================================================
   FUNTERN - General Scripts
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

    /* --- Authentication State --- */
    const updateAuthState = () => {
        const userName = localStorage.getItem('funtern_user');
        const navBtn = document.querySelector('.nav-btn');
        
        if (userName && navBtn) {
            // Replace Login/Register button with User Profile
            const profileHTML = `
                <div class="user-profile" style="display: flex; align-items: center; gap: 12px; font-weight: 500;">
                    <a href="dashboard.html" style="text-decoration: none;">
                        <div class="avatar" style="width: 36px; height: 36px; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">${userName.substring(0, 2).toUpperCase()}</div>
                    </a>
                    <a href="#" id="logout-btn" style="color: var(--text-muted); font-size: 0.9rem;">Logout</a>
                </div>
            `;
            navBtn.outerHTML = profileHTML;
            
            // Handle Logout
            document.getElementById('logout-btn').addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('funtern_user');
                window.location.reload();
            });
        }
    };
    updateAuthState();

    /* --- Mobile Menu Toggle --- */
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            
            // Toggle icon
            const icon = menuToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close mobile menu when a link is clicked
    const navItems = document.querySelectorAll('.nav-links li a');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    });

    /* --- Navbar Scroll Effect --- */
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(15, 23, 42, 0.95)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.5)';
        } else {
            navbar.style.background = 'rgba(15, 23, 42, 0.85)';
            navbar.style.boxShadow = 'none';
        }
    });

    /* --- Intersection Observer for Scroll Reveal Animations --- */
    const revealElements = document.querySelectorAll(
        '.reveal, .reveal-up, .reveal-left, .reveal-right'
    );

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                // Add active class to start animation
                entry.target.classList.add('active');
                
                // Set animation delays based on inline styles if any
                const delay = entry.target.style.transitionDelay;
                if (delay) {
                    entry.target.style.transitionDelay = delay;
                }
                
                // Unobserve so animation only happens once
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    /* --- Trigger initial reveals for above fold content --- */
    setTimeout(() => {
        const initialReveals = document.querySelectorAll('.hero .reveal, .hero .reveal-right');
        initialReveals.forEach(el => el.classList.add('active'));
    }, 100);

    /* --- Form Submission Logic --- */
    const waitlistForm = document.getElementById('waitlist-form');
    if (waitlistForm) {
        waitlistForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const btn = waitlistForm.querySelector('button[type="submit"]');
            const btnText = btn.querySelector('.btn-text');
            const statusDiv = document.getElementById('form-status');
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            // Loading state
            btn.disabled = true;
            btnText.textContent = 'Submitting...';
            statusDiv.textContent = '';
            statusDiv.className = 'form-status';

            try {
                const response = await fetch('http://127.0.0.1:5000/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, message })
                });

                const result = await response.json();

                if (response.ok) {
                    statusDiv.textContent = result.message || 'Successfully joined the waitlist!';
                    statusDiv.classList.add('success');
                    waitlistForm.reset();
                } else {
                    statusDiv.textContent = result.error || 'Something went wrong. Please try again.';
                    statusDiv.classList.add('error');
                }
            } catch (error) {
                statusDiv.textContent = 'Network error. Make sure the backend is running.';
                statusDiv.classList.add('error');
            } finally {
                // Reset button state
                btn.disabled = false;
                btnText.textContent = 'Submit Details';
            }
        });
    }

});
