//cards
  (function(){
    const cards = document.querySelectorAll('#servicios-it .servicio-card');
    const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

    function closeOthers(current){
      cards.forEach(c=>{
        if(c!==current){
          c.classList.remove('is-open');
          const head = c.querySelector('.servicio-head');
          if(head) head.setAttribute('aria-expanded','false');
        }
      });
    }

    function bind(){
      cards.forEach(card=>{
        const head = card.querySelector('.servicio-head');
        if(!head) return;

        head.addEventListener('click', ()=>{
          if(!isMobile()) return;
          const open = card.classList.contains('is-open');
          if(open){
            card.classList.remove('is-open');
            head.setAttribute('aria-expanded','false');
          }else{
            closeOthers(card);
            card.classList.add('is-open');
            head.setAttribute('aria-expanded','true');
          }
        });

        head.addEventListener('keydown', (e)=>{
          if(!isMobile()) return;
          if(e.key === 'Enter' || e.key === ' '){
            e.preventDefault();
            head.click();
          }
        });
      });
    }

    function sync(){
      if(isMobile()){
        cards.forEach(c=>{
          c.classList.remove('is-open');
          const head = c.querySelector('.servicio-head');
          if(head) head.setAttribute('aria-expanded','false');
        });
      }else{
        cards.forEach(c=>{
          c.classList.add('is-open');
          const head = c.querySelector('.servicio-head');
          if(head) head.setAttribute('aria-expanded','true');
        });
      }
    }

    bind();
    sync();
    window.addEventListener('resize', sync);
  })();











  
