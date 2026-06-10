(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileMotionDisabled = window.matchMedia('(max-width: 920px)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const canAnimate = !prefersReducedMotion && !mobileMotionDisabled && finePointer;
    const smoothScroll = canAnimate ? 'smooth' : 'auto';

    const scrollToLead = () => {
        const lead = document.getElementById('lead');
        if (!lead) {
            return;
        }

        lead.scrollIntoView({ behavior: smoothScroll, block: 'start' });
    };

    const setupServicePrefill = () => {
        const serviceSelect = document.querySelector('[data-service-select]');
        const buttons = document.querySelectorAll('[data-select-service]');

        if (!serviceSelect || buttons.length === 0) {
            return;
        }

        buttons.forEach((button) => {
            button.addEventListener('click', (event) => {
                event.preventDefault();
                const serviceId = button.getAttribute('data-select-service');
                if (!serviceId) {
                    return;
                }

                serviceSelect.value = serviceId;
                serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
                scrollToLead();

                window.setTimeout(() => {
                    serviceSelect.focus({ preventScroll: true });
                }, prefersReducedMotion ? 0 : 420);
            });
        });
    };

    const setupGallery = () => {
        const gallery = document.querySelector('[data-gallery]');
        if (!gallery) {
            return;
        }

        const cards = Array.from(gallery.querySelectorAll('[data-gallery-card]'));
        const filters = Array.from(gallery.querySelectorAll('[data-brand-filter]'));
        const emptyState = gallery.querySelector('[data-gallery-empty]');
        const loadMore = gallery.querySelector('[data-gallery-more]');
        const initialVisible = Number.parseInt(gallery.getAttribute('data-initial-visible') || '6', 10);
        const step = Number.parseInt(gallery.getAttribute('data-step') || '6', 10);
        let activeBrand = 'all';
        let visibleCount = initialVisible;

        const hydrateImage = (card) => {
            const image = card.querySelector('img[data-src]');
            if (!image || image.getAttribute('src')) {
                return;
            }

            image.setAttribute('src', image.getAttribute('data-src') || '');
            image.removeAttribute('data-src');
        };

        const matchingCards = () => cards.filter((card) => {
            return activeBrand === 'all' || card.getAttribute('data-brand') === activeBrand;
        });

        const render = () => {
            const matches = matchingCards();

            cards.forEach((card) => {
                card.hidden = true;
            });

            matches.slice(0, visibleCount).forEach((card) => {
                hydrateImage(card);
                card.hidden = false;
            });

            if (emptyState) {
                emptyState.hidden = matches.length > 0;
            }

            if (loadMore) {
                loadMore.hidden = matches.length <= visibleCount;
            }
        };

        filters.forEach((filter) => {
            filter.addEventListener('click', () => {
                activeBrand = filter.getAttribute('data-brand-filter') || 'all';
                visibleCount = initialVisible;

                filters.forEach((item) => {
                    const isActive = item === filter;
                    item.classList.toggle('is-active', isActive);
                    item.setAttribute('aria-pressed', String(isActive));
                });

                render();
            });
        });

        if (loadMore) {
            loadMore.addEventListener('click', () => {
                visibleCount += step;
                render();
            });
        }

        render();
    };

    const clearFormErrors = (form) => {
        form.querySelectorAll('.is-invalid').forEach((field) => {
            field.classList.remove('is-invalid');
            field.removeAttribute('aria-invalid');
            field.removeAttribute('aria-describedby');
        });

        form.querySelectorAll('.field-error').forEach((error) => {
            error.remove();
        });
    };

    const setFieldError = (form, name, text) => {
        const field = form.elements[name];
        if (!field || typeof field === 'string') {
            return;
        }

        const id = `field-error-${name}`;
        field.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', id);

        const error = document.createElement('p');
        error.className = 'field-error';
        error.id = id;
        error.textContent = text;
        field.insertAdjacentElement('afterend', error);
    };

    const showFormMessage = (messageElement, type, text) => {
        if (!messageElement) {
            return;
        }

        messageElement.hidden = false;
        messageElement.className = `form-message ${type === 'success' ? 'is-success' : 'is-error'}`;
        messageElement.textContent = text;
    };

    const setupPhoneInput = () => {
        const phone = document.querySelector('input[name="phone"]');
        if (!phone) {
            return;
        }

        phone.addEventListener('input', () => {
            phone.value = phone.value.replace(/[^\d+()\-\s]/g, '').slice(0, 32);
        });
    };

    const setupLeadForm = () => {
        const form = document.querySelector('[data-lead-form]');
        if (!form) {
            return;
        }

        const messageElement = form.querySelector('[data-form-message]');
        if (form.dataset.staticForm === 'true') {
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                showFormMessage(messageElement, 'success', 'Это версия для просмотра на GitHub Pages. Для реальной заявки используйте рабочий сайт или телефоны на странице.');
            });
            return;
        }
        const submitButton = form.querySelector('button[type="submit"]');
        const submitText = submitButton ? submitButton.innerHTML : '';

        form.addEventListener('input', (event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement)) {
                return;
            }

            const describedBy = target.getAttribute('aria-describedby');
            if (describedBy) {
                document.getElementById(describedBy)?.remove();
            }

            target.classList.remove('is-invalid');
            target.removeAttribute('aria-invalid');
            target.removeAttribute('aria-describedby');
        });

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            clearFormErrors(form);

            if (messageElement) {
                messageElement.hidden = true;
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerHTML = 'РћС‚РїСЂР°РІР»СЏРµРј Р·Р°РґР°С‡Сѓ...';
            }

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                });

                const result = await response.json().catch(() => ({
                    ok: false,
                    message: 'РЎРµСЂРІРµСЂ РѕС‚РІРµС‚РёР» РЅРµ С‚Р°Рє, РєР°Рє РѕР¶РёРґР°Р»РѕСЃСЊ. РџРѕРїСЂРѕР±СѓР№С‚Рµ РµС‰Рµ СЂР°Р· РёР»Рё РїРѕР·РІРѕРЅРёС‚Рµ.',
                    errors: {},
                }));

                if (!response.ok || !result.ok) {
                    Object.entries(result.errors || {}).forEach(([name, text]) => {
                        setFieldError(form, name, String(text));
                    });

                    showFormMessage(messageElement, 'error', result.message || 'РџСЂРѕРІРµСЂСЊС‚Рµ РїРѕР»СЏ вЂ” РјР°СЃС‚РµСЂСѓ РЅСѓР¶РЅС‹ РєРѕСЂСЂРµРєС‚РЅС‹Рµ РґР°РЅРЅС‹Рµ РґР»СЏ СЂР°СЃС‡РµС‚Р°.');
                    return;
                }

                form.reset();
                showFormMessage(messageElement, 'success', result.message || 'Р—Р°РґР°С‡Р° СѓС€Р»Р° РІ Telegram. РљРѕРјР°РЅРґР° Р‘Р‘Р› СЃРІСЏР¶РµС‚СЃСЏ СЃ РІР°РјРё.');
            } catch (error) {
                showFormMessage(messageElement, 'error', 'РќРµ СѓРґР°Р»РѕСЃСЊ РѕС‚РїСЂР°РІРёС‚СЊ Р·Р°РґР°С‡Сѓ. РџСЂРѕРІРµСЂСЊС‚Рµ РёРЅС‚РµСЂРЅРµС‚ РёР»Рё РїРѕР·РІРѕРЅРёС‚Рµ РїРѕ С‚РµР»РµС„РѕРЅСѓ РЅР° СЃС‚СЂР°РЅРёС†Рµ.');
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.innerHTML = submitText;
                }
            }
        });
    };

    const setupLiquidInteractions = () => {
        if (!canAnimate) {
            return;
        }

        const tiltItems = document.querySelectorAll(
            '.hero-visual, .service-showcase, .signal-card, .pain-card, .service-card, .review-card, .benefit-card, .gallery-card, .contact-card, .lead-form'
        );

        tiltItems.forEach((item) => {
            item.addEventListener('mousemove', (event) => {
                const rect = item.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                item.style.transform = `perspective(900px) rotateX(${(-y * 2.4).toFixed(2)}deg) rotateY(${(x * 2.4).toFixed(2)}deg) translateY(-4px)`;
            });

            item.addEventListener('mouseleave', () => {
                item.style.transform = '';
            });
        });

        const magneticItems = document.querySelectorAll('.button, .mini-price, .filter-chip');
        magneticItems.forEach((item) => {
            item.addEventListener('mousemove', (event) => {
                const rect = item.getBoundingClientRect();
                const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
                const y = (event.clientY - rect.top - rect.height / 2) * 0.08;
                item.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
            });

            item.addEventListener('mouseleave', () => {
                item.style.transform = '';
            });
        });
    };

    setupServicePrefill();
    setupGallery();
    setupPhoneInput();
    setupLeadForm();
    setupLiquidInteractions();
})();

