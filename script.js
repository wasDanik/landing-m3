document.addEventListener('DOMContentLoaded', () => {

    // --- Логика темы (сохранение и применение) ---
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        if (document.documentElement.classList.contains('dark')) {
            themeToggle.checked = true;
        }
        themeToggle.addEventListener('change', () => {
            if (themeToggle.checked) {
                document.documentElement.classList.add('dark');
                localStorage.setItem('theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // --- Логика бургер-меню ---
    const burgerIcon = document.querySelector('.burger-icon');
    const navLinksWrapper = document.querySelector('.nav-links-wrapper');
    if (burgerIcon && navLinksWrapper) {
        const navLinks = navLinksWrapper.querySelector('.nav-links');
        burgerIcon.addEventListener('click', () => {
            navLinksWrapper.classList.toggle('active');
            burgerIcon.classList.toggle('open');
            document.body.classList.toggle('body-no-scroll');
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinksWrapper.classList.remove('active');
                burgerIcon.classList.remove('open');
                document.body.classList.remove('body-no-scroll');
            });
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 599) {
                navLinksWrapper.classList.remove('active');
                burgerIcon.classList.remove('open');
                document.body.classList.remove('body-no-scroll');
            }
        });
    }

    // --- Кнопка "Наверх" ---
    const scrollToTopBtn = document.querySelector('.scroll-to-top');
    if (scrollToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollToTopBtn.classList.add('show');
            } else {
                scrollToTopBtn.classList.remove('show');
            }
        });
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // --- Слайдер отзывов ---
    const sliderWrapper = document.querySelector('.review-slider-wrapper');
    if (sliderWrapper) {
        const slides = sliderWrapper.querySelectorAll('.review-slide');
        const dots = document.querySelectorAll('.review-slide .menu-dots');
        if (slides.length > 0 && dots.length > 0) {
            let currentSlide = 0;
            let slideInterval;
            let touchStartX = 0;
            let touchEndX = 0;

            const setSliderHeight = () => {
                sliderWrapper.style.height = 'auto';
                let maxHeight = 0;
                slides.forEach(slide => {
                    if (slide.offsetHeight > maxHeight) {
                        maxHeight = slide.offsetHeight;
                    }
                });
                sliderWrapper.style.height = `${maxHeight}px`;
            };

            const goToSlide = (slideIndex) => {
                slides.forEach(slide => slide.classList.remove('active-slide'));
                slides[slideIndex].classList.add('active-slide');
                dots.forEach(dot => {
                    if (parseInt(dot.dataset.slideTo) === slideIndex) {
                        dot.classList.add('active');
                    } else {
                        dot.classList.remove('active');
                    }
                });
                currentSlide = slideIndex;
            };

            const prevSlide = () => {
                const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
                goToSlide(prevIndex);
            };

            const nextSlide = () => {
                const nextIndex = (currentSlide + 1) % slides.length;
                goToSlide(nextIndex);
            };

            const handleSwipe = () => {
                const swipeThreshold = 50;
                if (touchEndX < touchStartX - swipeThreshold) {
                    nextSlide();
                    startSlider();
                }
                if (touchEndX > touchStartX + swipeThreshold) {
                    prevSlide();
                    startSlider();
                }
            };

            const startSlider = () => {
                clearInterval(slideInterval);
                slideInterval = setInterval(nextSlide, 3000);
            };

            const stopSlider = () => {
                clearInterval(slideInterval);
            };

            dots.forEach(dot => {
                dot.addEventListener('click', () => {
                    const slideIndex = parseInt(dot.dataset.slideTo);
                    goToSlide(slideIndex);
                    startSlider();
                });
            });

            sliderWrapper.addEventListener('mouseenter', stopSlider);
            sliderWrapper.addEventListener('mouseleave', startSlider);
            sliderWrapper.addEventListener('touchstart', e => {
                touchStartX = e.changedTouches[0].screenX;
                stopSlider();
            });
            sliderWrapper.addEventListener('touchend', e => {
                touchEndX = e.changedTouches[0].screenX;
                handleSwipe();
            });

            setSliderHeight();
            window.addEventListener('resize', setSliderHeight);
            goToSlide(0);
            startSlider();
        }
    }

    // --- Аккордеон для FAQ ---
    const questionItems = document.querySelectorAll('.question-item');
    if (questionItems.length > 0) {
        questionItems.forEach(item => {
            item.addEventListener('click', () => {
                item.classList.toggle('open');
            });
        });
    }

    // --- Вспомогательные функции для проектов ---
    const formatDuration = (days) => {
        if (days <= 1) return '1 day';
        if (days < 7) return `${days} days`;
        if (days < 30) {
            const weeks = Math.round(days / 7);
            return `${weeks} week${weeks > 1 ? 's' : ''}`;
        }
        const months = Math.round(days / 30);
        return `${months} month${months > 1 ? 's' : ''}`;
    };

    const createProjectCardHTML = (project) => {
        const imageUrl = project.image || 'https://masterpiecer-images.s3.yandex.net/5fd531dca6427c7:upscaled';
        const techText = project.meta.technologies.join(' | ');
        const durationText = formatDuration(project.meta.duration_days);

        return `
            <article class="news-item">
                <img src="${imageUrl}" alt="Screenshot of ${project.title} project" class="title-img">
                <p class="tema">${project.tag}</p>
                <a href="#" class="link">
                    <h3>${project.title}</h3>
                    <img src="img/arrow.svg" alt="link-arrow">
                </a>
                <p class="desc">${project.description}</p>
                <p class="ago-languages">${durationText} | ${techText}</p>
                <p class="date">${project.created_at}</p>
            </article>
        `;
    };

    // --- Логика для главной страницы (случайные проекты) ---
    const mainProjectsContainer = document.querySelector('#projects .news-list');
    if (mainProjectsContainer) {
        const getRandomProjects = (projects, count) => {
            const shuffled = [...projects].sort(() => 0.5 - Math.random());
            return shuffled.slice(0, count);
        };

        const loadRandomProjects = async () => {
            try {
                const response = await fetch('projects.json');
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                const projects = await response.json();
                const randomProjects = getRandomProjects(projects, 3);
                
                mainProjectsContainer.innerHTML = '';
                randomProjects.forEach(project => {
                    const projectHTML = createProjectCardHTML(project);
                    mainProjectsContainer.insertAdjacentHTML('beforeend', projectHTML);
                });
            } catch (error) {
                console.error('Could not load random projects:', error);
            }
        };
        loadRandomProjects();
    }

    // --- Логика для страницы проектов (фильтр) ---
    const projectsPage = document.querySelector('.projects-page');
    if (projectsPage) {
        const projectsContainer = projectsPage.querySelector('.news-list');
        const filterButtons = document.querySelectorAll('.projects-nav p');
        let allProjects = [];

        const renderProjects = (projectsToRender) => {
            projectsContainer.innerHTML = '';
            projectsToRender.forEach(project => {
                const projectHTML = createProjectCardHTML(project);
                projectsContainer.insertAdjacentHTML('beforeend', projectHTML);
            });
        };

        const initializeProjectsPage = async () => {
            try {
                const response = await fetch('projects.json');
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                allProjects = await response.json();
                renderProjects(allProjects);

                filterButtons.forEach(button => {
                    button.addEventListener('click', () => {
                        filterButtons.forEach(btn => btn.classList.remove('active'));
                        button.classList.add('active');
                        const filter = button.textContent.trim();
                        let filteredProjects;
                        if (filter === 'View all') {
                            filteredProjects = allProjects;
                        } else if (filter === 'Websites') {
                            filteredProjects = allProjects.filter(project => project.tag === 'Website');
                        } else if (filter === 'Applications') {
                            filteredProjects = allProjects.filter(project => project.tag === 'Application');
                        }
                        renderProjects(filteredProjects);
                    });
                });
            } catch (error) {
                console.error('Could not initialize projects page:', error);
            }
        };
        initializeProjectsPage();
    }
});