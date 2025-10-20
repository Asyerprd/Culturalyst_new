'use client';

import { useEffect } from 'react';

// Optional: declare global vars so TypeScript doesn’t complain
declare global {
  interface Window {
    $: any;
    Swiper: any;
    Lenis: any;
  }
}

export default function HeroClient() {
  useEffect(() => {
    // Wait until jQuery, Swiper, and Lenis exist
    const interval = setInterval(() => {
      if (window.$ && window.Swiper && window.Lenis) {
        const $ = window.$;

        // ✅ Swiper init
        const swiper = new window.Swiper('.swiper.hero_section', {
          direction: 'horizontal',
          allowTouchMove: false,
          loop: true,
          speed: 1000,
          navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
          },
        });

        // ✅ Dropdown animation logic
        function getEmWidth($el: any, text: string) {
          const $temp = $('<span>')
            .text(text)
            .css({
              visibility: 'hidden',
              position: 'absolute',
              whiteSpace: 'nowrap',
              font: $el.css('font'),
            })
            .appendTo('body');
          const pxWidth = $temp.width();
          const fontSizePx = parseFloat($el.css('font-size'));
          $temp.remove();
          return pxWidth / fontSizePx + 'em';
        }

        function animateLabel($label: any, newText: string) {
          const newWidth = getEmWidth($label, newText);
          $label.animate({ opacity: 0 }, 150, 'swing', () => {
            $label.animate({ width: newWidth }, 250, 'swing', () => {
              $label.text(newText).animate({ opacity: 1 }, 150, 'swing');
            });
          });
        }

        // ✅ Initialize dropdown default text (no `this`)
        $('.nav-item').each((_idx: any, el: any) => {
          const $el = $(el);
          const firstOption = $el.find('.dropdown-option:first').text();
          const $label = $el.find('.filter-label');
          $label.text(firstOption);
          $label.css('width', getEmWidth($label, firstOption));
        });

        // ✅ Toggle dropdown (arrow function, use e.currentTarget)
        $('.dropdown-toggle').on('click.hero', (e: any) => {
          e.preventDefault();
          const $target = $(e.currentTarget);
          $target.siblings('.dropdown-menu').stop(true, true).slideToggle(300);
        });

        // ✅ Handle option click (arrow function, no `this`)
        $('.dropdown-option').on('click.hero', (e: any) => {
          const $target = $(e.currentTarget);
          const selectedText = $target.text();
          const $navItem = $target.closest('.nav-item');
          const group = $navItem.data('group');
          const $relatedNavItems = group ? $(`.nav-item[data-group="${group}"]`) : $navItem;

          $relatedNavItems.each((_i: any, relEl: any) => {
            const $label = $(relEl).find('.filter-label');
            animateLabel($label, selectedText);
          });

          $target.parent('.dropdown-menu').slideUp(300);
        });

        // ✅ Close dropdown when clicking outside
        $(document).on('click.hero', (e: any) => {
          if (!$(e.target).closest('.nav-item').length) {
            $('.dropdown-menu').slideUp(300);
          }
        });

        // ✅ Lenis smooth scroll setup
        const lenis = new window.Lenis({
          lerp: 0.1,
          wheelMultiplier: 0.7,
          gestureOrientation: 'vertical',
          normalizeWheel: false,
          smoothTouch: false,
        });

        function raf(t: number) {
          lenis.raf(t);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        $('[data-lenis-start]').on('click.hero', () => lenis.start());
        $('[data-lenis-stop]').on('click.hero', () => lenis.stop());
        $('[data-lenis-toggle]').on('click.hero', (e: any) => {
          const $toggle = $(e.currentTarget);
          $toggle.toggleClass('stop-scroll');
          $toggle.hasClass('stop-scroll') ? lenis.stop() : lenis.start();
        });

        clearInterval(interval); // ✅ stop waiting once everything initialized
      }
    }, 200);

    return () => {
      clearInterval(interval);
      // remove namespaced handlers to avoid duplicates if component unmounts/remounts
      if (typeof window !== 'undefined' && window.$) {
        const $ = window.$;
        $('.dropdown-toggle').off('.hero');
        $('.dropdown-option').off('.hero');
        $(document).off('.hero');
        $('[data-lenis-start]').off('.hero');
        $('[data-lenis-stop]').off('.hero');
        $('[data-lenis-toggle]').off('.hero');
      }
    };
  }, []);

  return null; // this component only runs script
}
