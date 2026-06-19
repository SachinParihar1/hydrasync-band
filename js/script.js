
// 1. Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Connect Lenis to GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// 2. Mobile Burger Menu Setup
const burgerMenu = document.querySelector('.burger-menu');
const navContent = document.querySelector('.nav-content');

if (burgerMenu) {
    burgerMenu.addEventListener('click', () => {
        navContent.classList.toggle('active');
        burgerMenu.classList.toggle('toggle');
    });

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-link, .nav-btn').forEach(link => {
        link.addEventListener('click', () => {
            navContent.classList.remove('active');
            burgerMenu.classList.remove('toggle');
        });
    });
}

// 3. Canvas Setup
const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d');

// Canvas responsive scaling function
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render(); // re-render current frame on resize
}
window.addEventListener('resize', resizeCanvas);

const frameCount = 115; // 40 frames from first clip + 75 frames from second clip
const currentFrame = (index) => {
    if (index < 40) {
        return `./assets/ezgif-45ed39d62c7a3b38-jpg/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;
    } else {
        return `./assets/ezgif-4ca8180acb5c5c60-jpg/ezgif-frame-${(index - 40 + 1).toString().padStart(3, '0')}.jpg`;
    }
};

const images = [];
const hydraSync = { frame: 0 };

resizeCanvas();

// 3. Preload Images
let loadedImages = 0;
const loader = document.getElementById('loader');
const progressText = document.getElementById('progress');

for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    img.onload = () => {
        loadedImages++;
        let progress = Math.round((loadedImages / frameCount) * 100);
        progressText.innerText = progress;
        
        if (loadedImages === frameCount) {
            // Hide Loader
            gsap.to(loader, {
                opacity: 0,
                duration: 1,
                onComplete: () => {
                    loader.style.display = 'none';
                    
                    // Navbar Entry Animation
                    gsap.to('.navbar', {
                        y: 0,
                        opacity: 1,
                        duration: 1.2,
                        ease: "power3.out"
                    });

                    initScrollTriggers();
                }
            });
            // Draw first frame
            render();
        }
    };
    // error fallback for incomplete frames
    img.onerror = () => {
       loadedImages++;
       if (loadedImages === frameCount) {
            // Hide Loader even if some images errored
            gsap.to(loader, {
                opacity: 0,
                duration: 1,
                onComplete: () => {
                    loader.style.display = 'none';
                    
                    // Navbar Entry Animation
                    gsap.to('.navbar', {
                        y: 0,
                        opacity: 1,
                        duration: 1.2,
                        ease: "power3.out"
                    });

                    initScrollTriggers();
                }
            });
            render();
        }
    };
    images.push(img);
}

function render() {
    const frameIndex = Math.round(hydraSync.frame);
    if(!images[frameIndex]) return;
    const img = images[frameIndex];
    
    // Clear canvas
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate ratio to cover canvas
    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        drawWidth = canvas.height * imgRatio;
        drawHeight = canvas.height;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// 4. GSAP ScrollTriggers
function initScrollTriggers() {
    
    // Animate canvas frames based on scroll of .scroll-content
    gsap.to(hydraSync, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: ".scroll-content",
            start: "top top",
            end: "bottom bottom",
            scrub: 1, // smooth sweeping effect
        },
        onUpdate: render // redraw canvas whenever frame changes
    });

    // Reveal text blocks naturally as you scroll down
    const textBlocks = gsap.utils.toArray('.text-block');
    textBlocks.forEach(block => {
        gsap.to(block, {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
                trigger: block,
                start: "top 75%", // Triggers when the top of the block hits 75% down the viewport
                end: "bottom center",
                toggleActions: "play none none reverse"
            }
        });
    });

    // Reveal final creative page
    gsap.to('.final-content', {
        y: 0,
        opacity: 1,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".final-page",
            start: "top center",
            toggleActions: "play none none reverse"
        }
    });

    // --- DESIGN SECTION ANIMATIONS --- //
    // Generic slide-up text animation
    gsap.utils.toArray('.slide-up').forEach(element => {
        gsap.fromTo(element, 
            { y: 50, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: element,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Generic fade-in image/container animation
    gsap.utils.toArray('.fade-in').forEach(element => {
        gsap.fromTo(element, 
            { scale: 0.95, opacity: 0 },
            {
                scale: 1,
                opacity: 1,
                duration: 1.2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: element,
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Staggered fade-up for lighting section
    gsap.utils.toArray('.fade-up').forEach((element) => {
        let delayVal = 0;
        if (element.classList.contains('delay-1')) delayVal = 0.2;
        if (element.classList.contains('delay-2')) delayVal = 0.4;

        gsap.fromTo(element, 
            { y: 60, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                delay: delayVal,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: element.parentElement,
                    start: "top 75%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });
}
