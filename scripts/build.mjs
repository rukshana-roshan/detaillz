import fs from 'node:fs';
import path from 'node:path';
import { SITE, ICONS, SERVICE_GROUPS, SERVICES, PLANS, PACKAGES, PROJECTS, PORTFOLIO_PROJECTS, ARTICLES } from './data.mjs';
import crypto from 'node:crypto';
import { layout, esc, orgSchema, breadcrumbSchema, ctaBand } from './templates.mjs';

const ROOT = path.resolve(process.cwd());
const write = (rel, html) => {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
};

// Version tag from the file's content, so browsers fetch a changed file straight away
const versioned = rel => `${rel}?v=${crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8)}`;

const checkLi = txt => `<li>${ICONS.check}<span>${esc(txt)}</span></li>`;

// ---- Shared Plan Cards Builder ----
function renderPlans(base = '') {
  return PLANS.map(p => `
    <div class="card tilt${p.featured ? ' pick' : ''}">
      <div class="row1">
        <h3>${esc(p.name)}</h3>
        ${p.featured ? '<span class="badge amber diamond">Most popular</span>' : ''}
      </div>
      <p class="amt" data-month="${p.monthly}">$${p.monthly.toLocaleString('en-US')}</p>
      <p class="per">per month</p>
      <p class="save-note" aria-live="polite"></p>
      <p class="desc">${esc(p.tagline)}</p>
      <ul>${p.features.map(checkLi).join('')}</ul>
      <a class="btn${p.featured ? '' : ' second'}" href="${base}contact.html?plan=${p.id}">Start with ${esc(p.name)}${p.featured ? ' ' + ICONS.arrow : ''}</a>
    </div>`).join('');
}

// ---- Shared Full-Bleed Editorial Service Photo ----
function serviceVisual(s, base = '') {
  const isWorkflow = s.slug === 'automation';
  return `<div class="svc-vis${isWorkflow ? ' is-contain' : ''}"><img src="${base}${s.img}" alt="${esc(s.imgAlt)}" loading="lazy" width="800" height="600"></div>`;
}

// =========================================================================
// 1. HOMEPAGE (index.html)
// =========================================================================
const buildIndex = () => {
  // Decorative service names drifting past the logo. Hidden from screen readers: the real, linked list is further down.
  // Four copies so the loop has no gap on very wide screens.
  const driftRow = (list, cls) => {
    const copy = `<span class="drift-set">${list.map(x => `<span>${esc(x.shortName)}</span>`).join('')}</span>`;
    return `<div class="drift ${cls}" aria-hidden="true"><div class="drift-track">${copy.repeat(4)}</div></div>`;
  };
  // Scroll opening: the logo builds itself around its centre tile, then js/home.js grows that tile into the photo.
  // Letter shapes are traced from the official stacked logo file.
  const hero = `
<section class="open" id="open" aria-labelledby="hero-title">
  <div class="open-stage">
    <div class="open-title">
      ${driftRow(SERVICES.slice(0, 6), 'drift-top')}
      ${driftRow(SERVICES.slice(6), 'drift-bottom')}
      <h1 id="hero-title"><span class="sr">Detaillz: </span>
        <svg class="open-logo" viewBox="210 100 785 684" aria-hidden="true">
          <defs><clipPath id="word-clip"><rect x="200" y="590" width="800" height="190"/></clipPath></defs>
          <g class="open-tiles" transform="translate(380 105) scale(0.898)">
          <rect width="154" height="154" rx="34" style="--tx:1;--ty:1;--i:0"/>
          <rect x="168" width="154" height="154" rx="34" style="--tx:0;--ty:1;--i:1"/>
          <path d="M336 0A154 154 0 0 1 490 154H336Z" style="--tx:-1;--ty:1;--i:2"/>
          <path d="M336 168H413A77 77 0 0 1 413 322H336Z" style="--tx:-1;--ty:0;--i:3"/>
          <path d="M336 336H490A154 154 0 0 1 336 490Z" style="--tx:-1;--ty:-1;--i:4"/>
          <rect x="168" y="336" width="154" height="154" rx="34" style="--tx:0;--ty:-1;--i:5"/>
          <rect y="336" width="154" height="154" rx="34" style="--tx:1;--ty:-1;--i:6"/>
          <rect y="168" width="154" height="154" rx="34" style="--tx:1;--ty:0;--i:7"/>
          <rect class="open-dot" x="168" y="168" width="154" height="154" rx="34"/>
          </g>
          <g clip-path="url(#word-clip)">
          <path class="lt" style="--i:0" d="M217.2 778.0C217.0 778.0 216.8 777.9 216.7 777.8C216.4 777.4 216.4 659.5 216.7 659.2C216.9 659.0 222.1 659.0 245.8 659.0C275.7 659.0 275.7 659.0 278.7 659.6C279.1 659.7 280.3 659.9 281.3 659.9C282.6 660.0 283.6 660.2 284.4 660.4C285.1 660.6 286.2 660.9 286.9 660.9C287.5 661.0 288.4 661.2 288.9 661.4C289.4 661.6 290.2 661.8 290.7 661.9C291.2 662.0 291.9 662.2 292.3 662.4C292.7 662.6 293.4 662.8 293.8 662.9C294.2 663.0 294.8 663.2 295.2 663.4C295.5 663.6 296.0 663.8 296.4 663.9C296.7 664.0 297.2 664.2 297.4 664.3C297.6 664.5 298.1 664.8 298.5 664.9C298.9 665.1 299.3 665.3 299.5 665.4C299.6 665.5 300.1 665.8 300.5 666.0C300.9 666.1 301.3 666.4 301.4 666.5C301.5 666.6 301.8 666.8 302.1 666.9C304.1 667.7 309.3 672.5 311.2 675.3C314.0 679.3 315.9 683.2 317.0 686.8C317.2 687.4 317.5 688.4 317.7 688.9C317.8 689.5 318.1 690.4 318.2 690.9C318.3 691.5 318.5 692.3 318.6 692.8C318.7 693.2 319.0 694.5 319.2 695.7C319.3 696.8 319.6 698.4 319.7 699.2C319.9 699.9 320.1 702.4 320.2 704.7C320.4 706.9 320.6 709.4 320.7 710.3C320.9 712.3 320.9 724.7 320.7 726.7C320.6 727.6 320.4 730.1 320.2 732.3C320.1 734.6 319.9 737.1 319.7 737.8C319.6 738.6 319.3 740.2 319.2 741.3C319.0 742.5 318.7 743.8 318.6 744.2C318.5 744.7 318.3 745.5 318.2 746.1C318.1 746.6 317.8 747.5 317.7 748.1C317.5 748.6 317.2 749.6 317.0 750.2C316.2 753.0 313.8 758.0 312.3 760.1C311.9 760.7 311.4 761.4 311.2 761.7C309.4 764.4 304.1 769.3 302.1 770.1C301.8 770.2 301.5 770.4 301.4 770.5C301.3 770.6 300.9 770.9 300.5 771.0C300.1 771.2 299.6 771.5 299.5 771.6C299.3 771.7 298.9 771.9 298.5 772.1C298.1 772.2 297.6 772.5 297.4 772.7C297.2 772.8 296.7 773.0 296.4 773.1C296.0 773.2 295.5 773.4 295.2 773.6C294.8 773.8 294.2 774.0 293.8 774.1C293.4 774.2 292.7 774.4 292.3 774.6C291.9 774.8 291.2 775.0 290.7 775.1C290.2 775.2 289.4 775.4 288.9 775.6C288.4 775.8 287.5 776.0 286.8 776.1C286.1 776.1 285.2 776.3 284.7 776.5C284.1 776.7 282.8 776.9 281.3 777.1C280.0 777.2 278.0 777.5 276.9 777.7C275.1 778.0 219.3 778.3 217.2 778.0ZM271.3 750.5C272.0 750.3 273.1 750.0 273.8 749.9C274.5 749.8 275.2 749.6 275.3 749.4C275.5 749.3 275.9 749.1 276.3 749.0C279.2 748.2 283.6 743.3 284.9 739.5C285.0 739.2 285.2 738.7 285.4 738.3C286.0 737.1 287.2 732.0 287.7 728.6C288.2 724.4 288.2 711.9 287.6 708.2C287.1 705.3 286.5 702.2 286.4 702.0C286.4 701.9 286.1 701.2 285.9 700.5C284.7 696.2 282.5 692.6 279.5 690.1C278.8 689.5 278.2 689.0 278.1 689.0C278.0 689.0 277.8 688.9 277.6 688.7C277.4 688.5 276.9 688.2 276.4 688.1C276.0 687.9 275.5 687.7 275.3 687.6C275.2 687.4 274.5 687.2 273.7 687.1C273.0 687.0 272.1 686.7 271.7 686.6C270.7 686.2 249.7 686.0 249.2 686.3C248.9 686.6 248.9 750.3 249.2 750.6C249.6 751.0 269.8 750.9 271.3 750.5Z"/>
          <path class="lt" style="--i:1" d="M350.2 777.7C349.7 777.5 348.7 777.3 348.1 777.2C347.4 777.1 346.7 776.8 346.5 776.7C346.3 776.5 345.8 776.3 345.4 776.1C342.8 775.1 339.7 771.9 338.8 769.4C338.6 769.0 338.4 768.5 338.3 768.2C338.1 768.0 337.9 767.2 337.8 766.7C337.6 766.1 337.4 765.1 337.2 764.5C336.9 763.5 336.9 761.8 336.9 718.6L336.9 673.8L337.3 672.3C337.5 671.6 337.7 670.6 337.8 670.1C337.9 669.7 338.2 668.9 338.4 668.4C338.6 668.0 338.9 667.3 339.1 667.0C340.2 664.5 343.1 661.8 345.5 660.8C345.8 660.7 346.3 660.5 346.5 660.3C346.7 660.2 347.3 660.0 347.8 659.9C348.3 659.8 349.3 659.6 350.0 659.4L351.2 659.0L388.8 659.0C414.4 659.0 426.5 659.1 426.7 659.2C427.0 659.3 427.0 659.7 427.0 672.5L427.0 685.6L426.6 685.9C426.3 686.1 423.4 686.2 399.2 686.2L372.1 686.2L371.2 686.7C370.0 687.4 369.5 688.3 369.3 690.2C369.1 692.3 369.1 704.1 369.3 704.5C369.5 704.8 370.0 704.8 393.6 704.8C415.0 704.8 417.6 704.9 418.0 705.1L418.3 705.4L418.3 718.5C418.3 729.4 418.3 731.7 418.1 731.8C417.9 732.0 411.5 732.0 393.8 732.0C373.1 732.1 369.7 732.1 369.4 732.3C369.2 732.5 369.1 733.1 369.2 740.2L369.3 747.8L369.7 748.7C370.0 749.4 370.3 749.8 371.0 750.2L371.9 750.8L399.1 750.8C423.4 750.8 426.3 750.9 426.6 751.1L427.0 751.4L427.0 764.5C427.0 777.3 427.0 777.7 426.7 777.8C426.0 778.2 351.2 778.0 350.2 777.7Z"/>
          <path class="lt" style="--i:2" d="M469.3 778.0C469.2 777.9 469.0 777.8 468.9 777.7C468.9 777.6 468.8 757.1 468.8 732.2C468.8 701.0 468.8 686.7 468.7 686.5C468.5 686.2 468.2 686.2 452.4 686.2C436.5 686.2 435.5 686.1 435.5 685.6C435.4 679.8 435.5 659.4 435.7 659.2C436.0 658.9 534.0 658.9 534.3 659.2C534.5 659.4 534.6 679.8 534.5 685.6C534.5 686.1 533.5 686.2 517.6 686.2C501.8 686.2 501.5 686.2 501.3 686.5C501.2 686.7 501.2 701.0 501.2 732.2C501.2 769.6 501.1 777.6 501.0 777.8C500.7 778.0 470.0 778.2 469.3 778.0Z"/>
          <path class="lt" style="--i:3" d="M537.7 778.0C526.0 778.0 521.4 777.9 521.2 777.8C520.9 777.6 520.9 777.1 521.2 776.8C521.4 776.7 521.6 776.3 521.8 775.8C521.9 775.3 522.1 774.7 522.3 774.5C522.5 774.0 523.4 772.0 523.8 770.9C523.9 770.6 524.2 769.9 524.3 769.6C524.5 769.2 524.8 768.4 525.1 767.8C525.3 767.2 525.7 766.4 525.8 766.0C526.0 765.6 526.3 764.8 526.6 764.2C526.8 763.6 527.1 762.9 527.3 762.6C527.6 761.9 528.4 759.8 528.9 758.7C529.1 758.2 529.3 757.6 529.4 757.4C529.5 757.2 529.7 756.9 529.7 756.7C529.8 756.4 530.1 755.7 530.3 755.1C530.6 754.5 531.1 753.5 531.3 752.9C531.6 752.3 531.8 751.6 531.9 751.3C532.0 750.9 532.3 750.2 533.3 747.9C533.6 747.3 533.8 746.7 533.8 746.6C533.8 746.5 534.0 746.1 534.2 745.8C534.6 744.9 535.4 742.8 535.8 741.9C535.9 741.6 536.2 740.9 536.3 740.6C536.5 740.2 536.8 739.4 537.1 738.8C537.3 738.2 537.7 737.4 537.8 737.0C538.0 736.6 538.3 735.8 538.6 735.2C538.8 734.6 539.1 733.9 539.3 733.6C539.6 732.9 540.5 730.8 540.8 729.9C540.9 729.6 541.2 728.9 541.3 728.6C541.7 727.7 542.4 726.0 542.9 724.8C543.1 724.2 543.4 723.6 543.5 723.3C543.6 723.1 543.8 722.4 544.1 721.8C544.3 721.2 544.7 720.4 544.8 720.0C545.0 719.6 545.3 718.8 545.6 718.2C545.8 717.6 546.1 716.9 546.3 716.6C546.6 715.9 547.5 713.8 547.8 712.9C547.9 712.6 548.2 711.9 548.3 711.6C548.5 711.2 548.8 710.4 549.1 709.8C549.3 709.2 549.7 708.4 549.8 708.0C550.0 707.6 550.3 706.8 550.6 706.2C550.8 705.6 551.1 704.9 551.3 704.6C551.6 703.9 552.5 701.8 552.9 700.7C553.1 700.2 553.3 699.7 553.3 699.6C553.5 699.4 553.7 698.8 554.9 695.7C555.1 695.2 555.3 694.6 555.4 694.4C555.5 694.2 555.7 693.9 555.7 693.7C555.8 693.4 556.1 692.7 556.4 692.1C557.6 689.3 558.1 688.2 558.4 687.4C558.7 687.0 558.8 686.5 558.8 686.5C558.8 686.2 561.9 679.9 562.8 678.2C563.2 677.6 563.7 676.7 563.9 676.3C564.3 675.7 565.2 674.2 566.6 672.2C567.8 670.4 571.4 666.7 573.1 665.5C573.5 665.2 574.1 664.8 574.3 664.6C575.0 664.0 579.0 662.0 579.6 661.9C580.0 661.8 580.5 661.6 580.8 661.5C581.1 661.3 581.9 661.0 582.6 660.9C583.3 660.8 584.1 660.6 584.4 660.4C584.7 660.3 585.7 660.1 586.6 660.0C587.5 659.9 588.7 659.7 589.2 659.6C589.8 659.5 590.8 659.4 591.5 659.2C593.1 658.9 634.0 658.9 634.5 659.2C635.0 659.4 635.0 777.6 634.5 777.8C634.0 778.1 603.2 778.1 602.9 777.8C602.7 777.7 602.7 776.0 602.7 768.0L602.7 758.3L602.0 758.2C600.7 757.8 563.9 758.0 563.5 758.4C563.3 758.6 563.2 758.9 563.2 759.0C563.2 759.2 563.0 759.7 562.8 760.2C562.3 761.2 561.2 764.1 561.2 764.2C561.2 764.3 561.0 764.7 560.8 765.2C560.3 766.2 559.2 769.1 559.2 769.2C559.2 769.3 559.0 769.7 558.8 770.2C558.3 771.2 557.2 774.1 557.2 774.2C557.2 774.3 557.0 774.7 556.8 775.1C556.6 775.6 556.3 776.3 556.1 776.8C555.6 778.2 557.5 778.1 537.7 778.0ZM602.0 730.8L602.7 730.7L602.7 708.8C602.7 689.2 602.6 687.0 602.4 686.8C602.1 686.5 601.6 686.5 601.0 686.9C600.8 686.9 600.5 687.0 600.3 687.0C599.8 687.0 597.6 688.1 596.6 688.9C593.8 691.1 592.2 692.9 589.6 696.9C588.5 698.7 585.3 704.9 585.1 705.8C585.0 706.1 584.9 706.4 584.7 706.6C584.4 707.1 583.6 709.1 583.1 710.5C582.9 711.1 582.4 712.2 582.1 713.0C581.7 713.8 581.3 714.8 581.1 715.3C580.9 715.8 580.7 716.4 580.6 716.6C580.5 716.8 580.3 717.1 580.3 717.3C580.2 717.6 579.9 718.3 579.7 718.9C579.4 719.5 578.9 720.5 578.7 721.1C578.4 721.7 578.2 722.4 578.1 722.7C578.0 722.9 577.8 723.5 577.6 724.0C577.4 724.5 577.0 725.4 576.7 726.1C576.4 726.7 576.1 727.4 576.1 727.6C576.0 727.9 575.7 728.6 575.4 729.2L574.8 730.4L575.2 730.7C575.6 731.1 600.8 731.2 602.0 730.8Z"/>
          <path class="lt" style="--i:4" d="M655.3 778.0C655.2 777.9 655.0 777.8 654.9 777.7C654.7 777.3 654.8 659.4 655.1 659.2C655.4 658.9 686.6 658.9 686.9 659.2C687.3 659.5 687.3 777.5 686.9 777.8C686.7 778.0 656.0 778.2 655.3 778.0Z"/>
          <path class="lt" style="--i:5" d="M753.8 778.0L720.8 777.9L719.8 777.6C719.2 777.4 718.3 777.2 717.8 777.1C717.3 777.0 716.7 776.8 716.5 776.7C716.3 776.5 715.8 776.3 715.4 776.1C712.8 775.1 709.7 771.9 708.8 769.4C708.6 769.0 708.4 768.5 708.3 768.2C708.1 768.0 707.9 767.2 707.8 766.6C707.6 765.9 707.4 765.2 707.3 765.0C706.9 763.7 706.8 760.7 706.8 710.6C706.8 668.5 706.9 659.4 707.0 659.2C707.4 658.9 738.6 658.9 738.9 659.2C739.1 659.4 739.2 667.6 739.2 703.6L739.2 747.8L739.7 748.7C740.0 749.4 740.3 749.8 741.0 750.2L741.9 750.8L764.8 750.8C785.2 750.8 787.6 750.9 788.0 751.1L788.3 751.4L788.3 764.5C788.3 778.8 788.4 777.9 787.4 778.0C787.1 778.1 772.0 778.1 753.8 778.0Z"/>
          <path class="lt lt-p" style="--i:6" d="M814.8 777.9C814.5 777.8 813.7 777.6 812.9 777.4C812.2 777.2 811.4 777.0 811.1 777.0C810.8 777.0 810.3 776.8 810.0 776.6C809.7 776.5 809.2 776.2 808.8 776.1C805.1 774.7 801.7 770.2 800.9 765.4C800.8 764.6 800.6 763.8 800.6 763.7C800.2 762.7 800.2 755.8 800.2 710.0C800.2 662.5 800.2 659.4 800.4 659.2C800.8 658.9 831.4 658.9 832.1 659.2L832.5 659.3L832.5 703.5C832.6 754.4 832.4 749.0 834.2 750.2L835.2 750.9L858.2 751.0C877.5 751.0 881.3 751.0 881.5 751.2C881.8 751.7 881.7 777.5 881.4 777.8C881.1 778.0 816.2 778.1 814.8 777.9Z"/>
          <path class="lt lt-p" style="--i:7" d="M937.9 778.0C895.9 778.0 888.7 778.0 888.5 777.8C888.2 777.4 888.3 756.4 888.6 755.8C888.9 755.2 889.0 755.0 895.1 748.0C895.5 747.5 897.1 745.6 898.6 743.8C900.1 742.1 901.7 740.1 902.3 739.4C903.4 738.2 905.5 735.7 909.7 730.8C911.0 729.2 913.2 726.6 914.6 725.0C916.0 723.4 917.4 721.7 917.7 721.2C918.1 720.8 919.3 719.4 920.3 718.2C923.5 714.5 923.8 714.2 926.6 710.8C928.1 709.1 929.7 707.1 930.3 706.4C931.8 704.7 934.6 701.4 937.7 697.7C939.2 695.9 940.6 694.3 940.8 694.1C941.0 693.9 942.2 692.5 943.6 690.9C944.9 689.3 946.1 688.0 946.2 687.9C946.4 687.7 946.4 687.2 946.0 687.1C945.8 687.0 933.4 687.0 918.3 687.0C894.0 686.9 890.8 686.9 890.6 686.7C890.2 686.3 890.2 659.6 890.5 659.2C890.9 658.8 986.6 658.9 987.0 659.3C987.4 659.6 987.5 680.3 987.2 681.9C987.0 682.7 986.9 682.8 981.9 688.7C977.1 694.3 974.2 697.8 971.4 701.2C964.4 709.6 964.2 709.8 959.4 715.4C958.7 716.3 956.9 718.4 955.4 720.2C953.9 721.9 951.7 724.6 950.4 726.2C949.1 727.7 946.9 730.4 945.4 732.2C943.9 733.9 942.3 735.8 941.8 736.4C941.3 737.0 940.0 738.4 939.0 739.7C937.9 740.9 935.8 743.5 934.3 745.3C932.8 747.1 931.4 748.7 931.2 748.9C930.8 749.2 930.7 749.7 931.0 749.9C931.1 750.0 943.8 750.0 959.2 750.0C987.7 750.0 987.8 750.0 988.2 750.6C988.5 751.0 988.4 777.4 988.0 777.7C987.6 778.1 989.8 778.1 937.9 778.0Z"/>
          </g>
        </svg>
        <span class="open-tag">Every detail, <span>handled.</span></span>
      </h1>
      <p class="open-hint" aria-hidden="true">Scroll to open <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m5 12 7 7 7-7"/></svg></p>
    </div>
    <div class="open-media">
      <img src="img/hero/hero-strategy.jpg" alt="Two digital studio leads collaborating over a laptop in a calm modern studio" width="1152" height="864" fetchpriority="high">
      <div class="open-scrim"></div>
      <div class="open-veil"></div>
    </div>
    <div class="wrap open-copy">
      <div class="open-copy-in">
        <p class="open-lead">We build and run your website, brand and content.</p>
        <p class="lead">So you can focus on running your business.</p>
        <div class="btns">
          <a class="btn lg" href="contact.html">Get a free estimate ${ICONS.arrow}</a>
          <a class="btn second lg" href="studio.html">Explore the tools</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

  const pulseImpact = `
<section class="pulse-impact" id="impact" aria-labelledby="h-impact">
  <div class="wrap">
    <div class="pulse-sec-head" data-r>
      <h2 id="h-impact">how we work in principle</h2>
      <a class="btn" href="about.html">about us</a>
    </div>
    <div class="pulse-stats" data-r>
      <div class="pulse-stat"><strong>clear</strong><span>written pricing first</span></div>
      <div class="pulse-stat"><strong>direct</strong><span>one person answers</span></div>
      <div class="pulse-stat"><strong>owned</strong><span>you keep what we build</span></div>
      <div class="pulse-stat"><strong>12</strong><span>integrated services</span></div>
    </div>
  </div>
</section>`;

  const pulseBrandBand = `
<section class="pulse-brand-band" aria-labelledby="h-brand-band">
  <div class="wrap pulse-brand-grid">
    <div class="pulse-brand-copy" data-r>
      <p class="label" style="color:var(--mint);margin-bottom:10px">The Detaillz Ecosystem</p>
      <h2 id="h-brand-band">One connected studio.</h2>
      <p>Your website, brand, content, automation and AI assistants — designed as one calm system instead of disconnected freelancers and guessing games.</p>
      <div class="btns">
        <a class="btn lg" href="studio.html">Explore the tools ${ICONS.arrow}</a>
        <a class="btn second lg" href="build.html">Build your project</a>
      </div>
    </div>
    <div class="dtz-mosaic-wrap" data-r aria-hidden="true">
      <div class="dtz-mosaic">
        <div class="dtz-mosaic-cell"><img src="img/services/websites.jpg" alt="" width="400" height="300" loading="lazy"></div>
        <div class="dtz-mosaic-cell"><img src="img/services/branding.jpg" alt="" width="400" height="300" loading="lazy"></div>
        <div class="dtz-mosaic-cell"><img src="img/services/ecommerce.jpg" alt="" width="400" height="300" loading="lazy"></div>
        <div class="dtz-mosaic-cell"><img src="img/services/seo.jpg" alt="" width="400" height="300" loading="lazy"></div>
        <span class="dtz-mosaic-centre"></span>
      </div>
    </div>
  </div>
</section>`;

  const ticker = `
<div class="ticker-band" id="promise-ticker" aria-label="Detaillz core standards">
  <div class="wrap ticker-wrap">
    <div class="ticker-viewport">
      <div class="ticker-track">
        <span>Written pricing before work starts</span>
        <span>One person who answers</span>
        <span>You own what we build</span>
        <span>Human approval on AI</span>
        <span>12 integrated services</span>
        <span>No hidden setup fees</span>
        <span>Written pricing before work starts</span>
        <span>One person who answers</span>
        <span>You own what we build</span>
        <span>Human approval on AI</span>
        <span>12 integrated services</span>
        <span>No hidden setup fees</span>
      </div>
    </div>
    <button type="button" class="ticker-ctrl" data-ticker-toggle aria-pressed="false" aria-label="Pause banner motion">Pause</button>
  </div>
</div>`;

  const spotlightSlugs = ['websites', 'ecommerce', 'branding', 'seo', 'automation', 'artificial-intelligence'];
  const spotlightList = spotlightSlugs.map(slug => SERVICES.find(s => s.slug === slug)).filter(Boolean);
  const spotlight = `
<section class="sec tour" id="capabilities" aria-labelledby="h-cap">
  <div class="wrap tour-stage">
    <div class="head" data-r>
      <div><p class="label">Core capabilities</p><h2 id="h-cap">Built as one connected system</h2></div>
      <div class="side"><a class="more" href="services.html">Browse all 12 services ${ICONS.arrow}</a></div>
    </div>
    <div class="cap-spot" id="cap-spotlight" data-r>
      <div class="cap-tabs" role="tablist" aria-label="Core studio capabilities">
        ${spotlightList.map((s, idx) => `
          <button type="button" class="cap-tab" role="tab" data-cap-tab="${s.slug}" aria-selected="${idx === 0}" tabindex="${idx === 0 ? 0 : -1}">
            <span class="c-num">0${idx + 1}</span>
            <span><span class="c-title">${esc(s.shortName)}</span><span class="c-sub">${esc(s.priceLabel)}</span></span>
            ${ICONS.arrow}
          </button>`).join('')}
      </div>
      <div class="cap-stage">
        ${spotlightList.map((s, idx) => `
          <div class="cap-panel${idx === 0 ? ' is-active' : ''}" role="tabpanel" data-cap-panel="${s.slug}" ${idx === 0 ? '' : 'hidden'}>
            <div class="cap-panel-vis${s.slug === 'media-production' ? ' dark' : ''}${s.img.includes('automation-setup') ? ' is-contain' : ''}">
              <img src="${s.img}" alt="${esc(s.imgAlt)}" width="760" height="520" loading="lazy">
            </div>
            <div class="cap-panel-body">
              <div class="cap-panel-head">
                <h3>${esc(s.name)}</h3>
                <span class="badge">${esc(s.priceLabel)}</span>
              </div>
              <p class="lead">${esc(s.desc)}</p>
              <ul class="cap-delivs">${s.deliverables.slice(0, 4).map(d => `<li>${ICONS.check}<span>${esc(d)}</span></li>`).join('')}</ul>
              <div class="cap-panel-foot">
                <a class="more" href="services/${s.slug}.html">View full service ${ICONS.arrow}</a>
                <a class="btn sm" href="build.html?service=${s.slug}">Add to project estimate</a>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>
  </div>
</section>`;

  const paths = `
<section class="sec paper" aria-labelledby="h-paths">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Two paths in</p><h2 id="h-paths">Two ways to grow. One team behind you.</h2><p class="lead">Whether you want a trusted team running your digital growth or want to inspect the autonomous tools yourself.</p></div>
    </div>
    <div class="paths" data-r>
      <div class="card path ink tilt">
        <span class="path-tag">Path B · Business owners</span>
        <h3>Let us run your digital growth.</h3>
        <p>More customers, less hassle. We build and run the essentials while you approve the decisions that matter.</p>
        <ul>
          ${checkLi('Get a professional, fast website you own')}
          ${checkLi('Attract more customers with local search & content')}
          ${checkLi('Improve your brand identity consistently')}
          ${checkLi('Automate repetitive enquiries and follow-ups')}
          ${checkLi('Approve important decisions before anything publishes')}
        </ul>
        <a class="btn lg" href="contact.html">Get a free estimate ${ICONS.arrow}</a>
      </div>
      <div class="card path tilt">
        <span class="path-tag">Path A · Builders and tech leads</span>
        <h3>Explore autonomous AI tools.</h3>
        <p>Real workflows you can inspect. Preview our upcoming workspace, Detaillz Studio, built around approval gates and ownership.</p>
        <ul>
          ${checkLi('Explore autonomous AI workflows and chat assistants')}
          ${checkLi('Inspect an interactive product demonstration')}
          ${checkLi('Discover Detaillz Studio (currently in development)')}
          ${checkLi('Preview white-label contract & WCAG contrast logic')}
        </ul>
        <a class="btn second lg" href="studio.html">Explore the tools ${ICONS.arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  const servicesDirectory = `
<section class="sec paper" id="services-overview" aria-labelledby="h-svcs">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Services</p><h2 id="h-svcs">Twelve services, one calm team</h2><p class="lead">Clear outcomes without technical jargon. Start with one service or combine several inside our project configurator.</p></div>
      <div class="side"><a class="btn second" href="build.html">Build your project ${ICONS.arrow}</a></div>
    </div>

    <div class="dir" data-r>
      ${SERVICE_GROUPS.map(g => `<div class="dir-col">
        <h3><a href="services.html#${g.id}">${esc(g.title)}</a></h3>
        <p>${esc(g.desc)}</p>
        <ul>${SERVICES.filter(x => x.group === g.id).map(x => `<li><a href="services/${x.slug}.html"><span>${esc(x.shortName)}</span><span class="dir-price">${esc(x.priceLabel)}</span></a></li>`).join('')}</ul>
      </div>`).join('')}
    </div>

    <div class="engage-grid" data-r>
      <div class="engage-card">
        <div class="e-top"><h3>Fixed one-off scope</h3><span class="badge">From $800</span></div>
        <p>Ideal for a defined launch — a new website, online store, brand kit, local SEO boost, automation setup or AI assistant — quoted in writing before we start.</p>
        <a class="more" href="pricing.html#packages">Compare one-off packages ${ICONS.arrow}</a>
      </div>
      <div class="engage-card is-dark">
        <div class="e-top"><h3>Monthly growth partner</h3><span class="badge amber diamond">From $500/mo</span></div>
        <p>One calm team keeping your website, SEO, design, content and workflows moving every month. No contract, no setup fee, and 15% off yearly billing.</p>
        <a class="more" href="pricing.html#plans">Compare monthly plans ${ICONS.arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  const journey = `
<section class="sec ink arch-grid" aria-labelledby="h-journey">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Digital growth journey</p><h2 id="h-journey">Four connected stages. Fewer gaps.</h2><p class="lead">Click any stage below to see how Detaillz connects discovery, trust, conversion and retention into one system.</p></div>
    </div>
    <div id="journey-interactive" data-r>
      <div class="j-stepper" role="group" aria-label="Digital growth journey stages">
        <button type="button" class="j-step-btn is-active" data-stage-btn="1" aria-pressed="true"><span>01</span><strong>Get found</strong></button>
        <button type="button" class="j-step-btn" data-stage-btn="2" aria-pressed="false"><span>02</span><strong>Win trust</strong></button>
        <button type="button" class="j-step-btn" data-stage-btn="3" aria-pressed="false"><span>03</span><strong>Make it easy</strong></button>
        <button type="button" class="j-step-btn" data-stage-btn="4" aria-pressed="false"><span>04</span><strong>Keep them</strong></button>
      </div>
      <div class="j-detail" id="journey-detail" aria-live="polite">
        <div class="j-detail-top">
          <span class="j-num">01</span>
          <div>
            <h3>Get found</h3>
            <p class="lead">Help nearby and ready-to-buy customers discover your business cleanly—before they ever hear your name.</p>
          </div>
        </div>
        <ul class="j-detail-grid">
          <li>${ICONS.check}<span>Technical &amp; local SEO foundations</span></li>
          <li>${ICONS.check}<span>Google Business Profile optimisation</span></li>
          <li>${ICONS.check}<span>Targeted paid campaigns (Scale plan)</span></li>
          <li>${ICONS.check}<span>Consistent listings &amp; search structure</span></li>
        </ul>
        <div class="j-detail-foot">
          <a class="more" style="color:var(--mint)" href="services/seo.html">Explore SEO &amp; visibility ${ICONS.arrow}</a>
          <a class="btn second sm" href="build.html">Configure your stack</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

  const renderPortfolioCard = p => `
    <article class="pf-card">
      <a class="pf-media" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.title)} live demo">
        <img src="${p.img}" alt="${esc(p.alt)}" width="640" height="360" loading="eager" decoding="async">
      </a>
      <div class="pf-body">
        <span class="pf-cat">${esc(p.category)}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="pf-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="pf-links">
          <a class="more" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">View live ↗</a>
          ${p.repoUrl ? `<a class="pf-repo" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
        </div>
      </div>
    </article>`;

  const portfolioCarousel = `
<section class="sec pf-sec pf-light" id="portfolio-carousel" aria-labelledby="h-pf">
  <div class="wrap">
    <div class="head" data-r>
      <div>
        <p class="label">Portfolio projects</p>
        <h2 id="h-pf">Built projects &amp; live demos</h2>
        <p class="lead">Web, e-commerce, full-stack and AI projects from Rukshana’s portfolio. Hover to pause, then open any of them live.</p>
      </div>
    </div>
  </div>
  <div class="pf-viewport" id="pf-viewport" aria-label="Automatic horizontal project carousel">
    <div class="pf-track" id="pf-track">
      ${PORTFOLIO_PROJECTS.map(renderPortfolioCard).join('')}
      ${PORTFOLIO_PROJECTS.map(renderPortfolioCard).join('')}
    </div>
  </div>
</section>`;

  const workPreview = `
<section class="sec" aria-labelledby="h-work">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Concept work</p><h2 id="h-work">Concept work, shown honestly</h2><p class="lead">Every business shown below is fictional—created to demonstrate our design, UX and workflow standards until client projects are authorised for publication.</p></div>
      <div class="side"><a class="more" href="work.html">Filter all concept work ${ICONS.arrow}</a></div>
    </div>
    <ul class="work">
      ${PROJECTS.map(pr => `
        <li class="${pr.size}" data-r>
          <a class="shot tilt" href="work.html#case-${pr.id}">
            <span class="pic${pr.img.includes('automation-setup') ? ' is-contain' : ''}"><img${pr.isScreen ? ' class="screen"' : ''} src="${pr.img}" alt="${esc(pr.alt)}" loading="lazy" width="900" height="720"></span>
          </a>
          <div class="cap">
            <div><h3>${esc(pr.name)}</h3><p>${esc(pr.subtitle)}</p></div>
            <span class="badge amber diamond">Concept</span>
          </div>
        </li>`).join('')}
    </ul>
  </div>
</section>`;

  const featuredCase = `
<section class="sec paper" aria-labelledby="h-case">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Concept case study</p><h2 id="h-case">How we approach a brief</h2><p class="lead">From problem to measurement strategy. Zero fabricated metrics or invented outcomes.</p></div>
      <div class="side"><a class="more" href="work.html#case-oak">See all case studies ${ICONS.arrow}</a></div>
    </div>
    <article class="case" data-r>
      <div class="shot"><span class="pic"><img src="img/services/websites.jpg" alt="Designer and client collaborating over a responsive website for Oak &amp; Alder" loading="lazy" width="900" height="675"></span></div>
      <div class="body">
        <span class="badge amber diamond">Concept study · Fictional interior design studio</span>
        <h3>Oak &amp; Alder: a website that books home visits</h3>
        <dl>
          <div><dt>The brief</dt><dd>${esc(PROJECTS[0].brief)}</dd></div>
          <div><dt>Our approach</dt><dd>${esc(PROJECTS[0].approach)}</dd></div>
          <div><dt>Deliverables</dt><dd><ul>${PROJECTS[0].deliverables.map(d => `<li>${esc(d)}</li>`).join('')}</ul></dd></div>
          <div><dt>Measurement plan</dt><dd>${esc(PROJECTS[0].measure)}</dd></div>
        </dl>
        <a class="btn second" href="build.html?service=websites">Configure a similar website ${ICONS.arrow}</a>
      </div>
    </article>
  </div>
</section>`;

  const pulseCases = `
<section aria-labelledby="h-work" id="pulse-case-switcher">
  <div class="sec" style="padding-block:clamp(48px,5vw,68px) 28px">
    <div class="wrap">
      <div class="pulse-sec-head" style="margin-bottom:0" data-r>
        <h2 id="h-work">concept work, shown honestly</h2>
        <a class="btn" href="work.html">all concept work</a>
      </div>
    </div>
  </div>
  <div class="pulse-cases-band">
    <div class="wrap">
      <div class="pulse-case-grid" id="pulse-case-panel" role="tabpanel" aria-live="polite">
        <div class="pulse-case-media" id="pc-media">
          <img id="pc-img" src="${PROJECTS[0].img}" alt="${esc(PROJECTS[0].alt)}" width="900" height="675" loading="lazy">
        </div>
        <div class="pulse-case-copy">
          <span class="badge dark-soft" id="pc-badge">concept study · ${esc(PROJECTS[0].industryLabel)}</span>
          <h3 id="pc-title">${esc(PROJECTS[0].name)}: ${esc(PROJECTS[0].subtitle)}</h3>
          <p id="pc-brief">${esc(PROJECTS[0].brief)}</p>
          <ul id="pc-delivs">${PROJECTS[0].deliverables.slice(0, 3).map(d => `<li>${ICONS.check}<span>${esc(d)}</span></li>`).join('')}</ul>
          <a class="btn" id="pc-link" href="work.html#case-${PROJECTS[0].id}">view full concept brief</a>
        </div>
      </div>
    </div>
  </div>
  <div class="pulse-case-selectors-wrap">
    <div class="wrap">
      <div class="pulse-case-selectors" role="tablist" aria-label="Switch featured concept project">
        ${PROJECTS.map((pr, i) => `
          <button type="button" class="pulse-case-tab" role="tab" data-case-id="${pr.id}" aria-selected="${i === 0 ? 'true' : 'false'}">
            ${esc(pr.name)}
            <span>${esc(pr.industryLabel)}</span>
          </button>`).join('')}
      </div>
      <script type="application/json" id="pulse-cases-data">${JSON.stringify(PROJECTS.map(p => ({ id: p.id, name: p.name, subtitle: p.subtitle, industryLabel: p.industryLabel, brief: p.brief, img: p.img, alt: p.alt, isWorkflow: p.img.includes('automation-setup'), delivs: p.deliverables.slice(0, 3) })))}</script>
    </div>
  </div>
</section>`;

  const pulsePillars = `
<section class="pulse-pillars" aria-label="Core studio pillars">
  <div class="wrap pulse-pillars-grid" data-r>
    <div class="pulse-pillar">
      <span class="pulse-pillar-ico">${ICONS.receipt}</span>
      <h3>clear pricing</h3>
      <p>Written scope and price agreed before work starts — never surprise invoices.</p>
    </div>
    <div class="pulse-pillar">
      <span class="pulse-pillar-ico">${ICONS.user}</span>
      <h3>one person answers</h3>
      <p>Talk directly to the team building your work, not a ticket queue.</p>
    </div>
    <div class="pulse-pillar">
      <span class="pulse-pillar-ico">${ICONS.key}</span>
      <h3>you own what we build</h3>
      <p>Websites, brand files and final deliverables belong to you once paid.</p>
    </div>
    <div class="pulse-pillar">
      <span class="pulse-pillar-ico">${ICONS.shield}</span>
      <h3>human approval</h3>
      <p>AI handles routine preparation; real people approve what goes live.</p>
    </div>
  </div>
</section>`;

  const pulseInsights = `
<section class="sec" aria-labelledby="h-insights">
  <div class="wrap">
    <div class="pulse-sec-head" data-r>
      <h2 id="h-insights">where practical guides meet real business</h2>
      <a class="btn" href="blog.html">all articles</a>
    </div>
    <div class="pulse-asym" data-r>
      <a class="pulse-asym-feature" href="${ARTICLES[0].slug}">
        <div class="pf-img"><img src="${ARTICLES[0].img}" alt="${esc(ARTICLES[0].alt)}" width="720" height="450" loading="lazy"></div>
        <div class="pf-txt">
          <span class="pulse-meta">${esc(ARTICLES[0].category)} · ${esc(ARTICLES[0].readTime)}</span>
          <h3>${esc(ARTICLES[0].title)}</h3>
          <p>${esc(ARTICLES[0].desc)}</p>
        </div>
      </a>
      <div class="pulse-asym-stack">
        ${ARTICLES.slice(1).map(a => `
          <a class="pulse-asym-row" href="${a.slug}">
            <div class="pr-img${a.img.includes('automation-setup') ? ' is-contain' : ''}"><img src="${a.img}" alt="${esc(a.alt)}" width="400" height="300" loading="lazy"></div>
            <div>
              <span class="pulse-meta">${esc(a.category)} · ${esc(a.readTime)}</span>
              <h3>${esc(a.title)}</h3>
              <p>${esc(a.desc)}</p>
            </div>
          </a>`).join('')}
      </div>
    </div>
  </div>
</section>`;

  const studioPreview = `
<section class="sec paper" aria-labelledby="h-studio">
  <div class="wrap studio-split">
    <div class="txt" data-r>
      <span class="badge amber">in development · interactive demo</span>
      <h2 id="h-studio">detaillz studio</h2>
      <p class="lead">Business owners approve what matters, and the routine runs itself.</p>
      <p>Explore our interactive product demonstration showing content calendars, approval workflows, lead CRM, reporting structure and white-label theme presets—clearly using sample data.</p>
      <div class="btns">
        <a class="btn lg" href="studio.html">open interactive demo</a>
        <a class="btn second lg" href="contact.html#need-studio">request early access</a>
      </div>
    </div>
    <div data-r>
      <a href="studio.html" style="display:block;border-radius:4px;overflow:hidden;border:1px solid var(--line);box-shadow:var(--lift-2)">
        <img src="img/studio-concept-v1.png" alt="Detaillz Studio dashboard concept interface with sample data for Oak &amp; Alder, Ridgewell and Lumen Studio" width="1280" height="720" loading="lazy">
      </a>
      <p class="caption" style="color:var(--caption);margin-top:10px">Concept UI preview with fictional client records. Production app is in development.</p>
    </div>
  </div>
</section>`;

  const trust = `
<section class="sec" aria-labelledby="h-trust">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Transparency first</p><h2 id="h-trust">Good work. No guesswork.</h2><p class="lead">We build trust through written pricing, clear ownership and honest communication—never fake reviews or invented statistics.</p></div>
    </div>
    <div class="trust-grid" data-r>
      <div class="trust-card"><span class="icon">${ICONS.receipt}</span><h3>Clear pricing</h3><p>Written scope and price agreed before work starts. No setup fees or hidden surprises.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.user}</span><h3>One person who answers</h3><p>You talk directly to the person managing your work, not a ticket queue or call centre.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.key}</span><h3>Client ownership</h3><p>Once paid for, final deliverables belong to you. Take them over any time.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.shield}</span><h3>Human approval</h3><p>Autonomous tools handle routine prep; people approve what goes out under your name.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.ruler}</span><h3>Honest concept work</h3><p>Fictional concepts are clearly badged as Concept until real clients approve publishing.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.check}</span><h3>Clear handover &amp; support</h3><p>Every website and store ships with documentation and training so your team feels confident.</p></div>
    </div>

    <div class="card empty" data-r style="margin-top:var(--space-6);background:var(--paper)">
      <span class="icon">${ICONS.quote}</span>
      <div>
        <p class="label">Client reviews</p>
        <h3 class="h3-size">No reviews yet, and none made up</h3>
        <p>We publish client testimonials only with real names and written permission. Until then, test how we work with a free estimate—a clear plan and written price within one business day.</p>
        <a class="more" href="contact.html">Get a free estimate ${ICONS.arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  const pricing = `
<section class="sec paper" id="pricing" aria-labelledby="h-pricing">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Pricing</p><h2 id="h-pricing">Hire the whole team by the month</h2><p class="lead">No contract, no setup fee. All prices in USD. One-off packages start at $800.</p></div>
      <div class="side">
        <div class="seg" data-billing-toggle role="group" aria-label="Billing period">
          <button type="button" data-bill="month" aria-pressed="true">Monthly</button>
          <button type="button" data-bill="year" aria-pressed="false">Yearly, save 15%</button>
        </div>
      </div>
    </div>
    <div class="plans" data-r>${renderPlans()}</div>
    <div class="plans-foot">
      <p class="muted">Prefer a single project? Compare all monthly plans and fixed starting packages.</p>
      <a class="more" href="pricing.html">Full pricing &amp; comparison table ${ICONS.arrow}</a>
    </div>
  </div>
</section>`;

  const homeFaqs = [
    ['How quickly will you reply?', 'Within one business day. A real person reads every estimate request.'],
    ['What will my project cost?', 'Monthly plans start at $500. One-off packages start at $800. We agree the exact price in writing before work starts.'],
    ['Do I own the website and files?', 'Yes. Once paid in full, you own the final deliverables. Third-party tools and font licences keep their own terms.'],
    ['Can I update the website myself?', 'Yes. Every website package includes training and handover so your team can edit content directly.'],
    ['Can I change or cancel my plan?', 'Yes. Upgrade, downgrade or cancel any time; changes take effect from your next billing period.'],
    ['Do you guarantee rankings or sales?', 'No one honestly can. Search and marketing depend on many factors outside anyone’s control. We commit to quality execution and honest reporting.']
  ];

  const faq = `
<section class="sec" id="faq" aria-labelledby="h-faq">
  <div class="wrap faq">
    <div data-r><p class="label">FAQ</p><h2 id="h-faq">Questions, answered</h2><p>Still unsure? Email <a href="mailto:${SITE.email}">${SITE.email}</a> or use our <a href="build.html">project configurator</a>.</p></div>
    <div class="qa" data-r>${homeFaqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>`;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeFaqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
  };

  const jump = `
<details class="jump" id="jump">
  <summary>Jump to</summary>
  <nav aria-label="Sections on this page">
    <a href="#impact">How we work</a>
    <a href="#portfolio-carousel">Built projects</a>
    <a href="#capabilities">Core capabilities</a>
    <a href="#services-overview">All 12 services</a>
    <a href="#pulse-case-switcher">Concept work</a>
    <a href="#pricing">Pricing</a>
    <a href="#faq">FAQ</a>
  </nav>
</details>`;

  write('index.html', layout({
    title: 'Detaillz | Every detail, handled.',
    description: 'Detaillz is an AI-first digital studio that builds and runs your website, brand and content. Clear written pricing, one person who answers, and you own what we build.',
    canonical: `${SITE.domain}/`,
    current: 'home',
    bodyClass: 'at-logo',
    schemas: [orgSchema(), { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.domain }, faqSchema],
    headExtra: `<link rel="preload" href="img/hero/hero-strategy.jpg" as="image">`,
    styles: [versioned('css/home.css')],
    scripts: [versioned('js/home.js')],
    content: hero + pulseImpact + pulseBrandBand + portfolioCarousel + spotlight + servicesDirectory + journey + pulseCases + pulsePillars + studioPreview + pricing + pulseInsights + faq + ctaBand('') + jump
  }));
};

// =========================================================================
// 2. SERVICES OVERVIEW (services.html)
// =========================================================================
const buildServicesHub = () => {
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Services</p>
      <h1>Twelve services, one team</h1>
      <p class="lead">Pick the single service you need today. The rest are ready when you grow—with the same person answering.</p>
      <div class="btns">
        <a class="btn lg" href="build.html">Build your project ${ICONS.arrow}</a>
        <a class="btn second lg" href="pricing.html">See pricing</a>
      </div>
    </div>
    <div class="scene" data-scene="layers" aria-hidden="true"></div>
  </div>
</header>
<section class="sec">
  <div class="wrap">
    ${SERVICE_GROUPS.map(g => {
      const list = SERVICES.filter(s => s.group === g.id);
      return `<div class="svc-group-block" id="${g.id}" data-r>
        <div class="svc-group-head">
          <div><h2>${esc(g.title)}</h2><p class="lead muted">${esc(g.desc)}</p></div>
        </div>
        <div class="bento-build">
          ${list.map(s => `
            <article class="svc-card tilt bento-span-6" id="${s.slug}">
              ${serviceVisual(s)}
              <div class="svc-body">
                <div class="svc-top">
                  <h3>${esc(s.name)}</h3>
                  <span class="svc-price">${esc(s.priceLabel)}</span>
                </div>
                <p class="svc-benefit">${esc(s.benefit)}</p>
                <p>${esc(s.desc)}</p>
                <div class="svc-actions">
                  <a class="more" href="services/${s.slug}.html">View service details ${ICONS.arrow}</a>
                  <a class="btn sm second" href="build.html?service=${s.slug}">Add to project</a>
                </div>
              </div>
            </article>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>
</section>
<section class="sec paper">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">How projects run</p><h2>Four clear steps from brief to handover</h2></div></div>
    <ol class="flow" data-r>
      <li><span class="n">1</span><h3 class="h4-size">Discovery</h3><p>We learn your goals and agree exact scope, timeline and price in writing.</p></li>
      <li><span class="n">2</span><h3 class="h4-size">Production</h3><p>We design and build with calm check-ins so there are no late surprises.</p></li>
      <li><span class="n">3</span><h3 class="h4-size">Delivery</h3><p>You review and approve. We launch and train you to run everything yourself.</p></li>
      <li><span class="n">4</span><h3 class="h4-size">Support</h3><p>Stay on a monthly plan or reach out whenever your business needs an update.</p></li>
    </ol>
  </div>
</section>
${ctaBand('')}`;

  write('services.html', layout({
    title: 'Services | Detaillz',
    description: 'Explore all 12 Detaillz services across Build it, Get found and Run smoother—websites, e-commerce, apps, hosting, domains, SEO, marketing, branding, media, automation, AI and consulting.',
    canonical: `${SITE.domain}/services.html`,
    current: 'services',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Services', url: SITE.domain + '/services.html' }])],
    scripts: ['js/scene.js'],
    content
  }));
};

// =========================================================================
// 3. ALL 12 INDIVIDUAL SERVICE PAGES (services/<slug>.html)
// =========================================================================
const buildServicePages = () => {
  for (const s of SERVICES) {
    const base = '../';
    const grp = SERVICE_GROUPS.find(g => g.id === s.group);
    const concept = PROJECTS.find(p => p.id === s.conceptId) || PROJECTS[0];
    const related = SERVICES.filter(x => x.group === s.group && x.slug !== s.slug).slice(0, 3);

    const content = `
<header class="page">
  <div class="wrap" style="display:block;min-height:0">
    <div class="svc-hero-grid">
      <div class="txt">
        <p class="crumbs"><a href="${base}index.html">Home</a> <span aria-hidden="true">/</span> <a href="${base}services.html">Services</a> <span aria-hidden="true">/</span> ${esc(grp.title)}</p>
        <span class="badge dark-soft">${esc(s.priceLabel)}</span>
        <h1>${esc(s.name)}</h1>
        <p class="lead">${esc(s.desc)}</p>
        <div class="btns">
          <a class="btn lg" href="${base}build.html?service=${s.slug}">Estimate this service ${ICONS.arrow}</a>
          <a class="btn second lg" href="${base}contact.html?service=${s.slug}">Quick enquiry</a>
        </div>
      </div>
      <div class="svc-hero-vis${s.img.includes('automation-setup') ? ' is-contain' : ''}">
        <img src="${base}${s.img}" alt="${esc(s.imgAlt)}" width="800" height="640">
      </div>
    </div>
  </div>
</header>

<section class="sec">
  <div class="wrap">
    <div class="two-col" data-r>
      <div class="card">
        <p class="label">The challenge</p>
        <h2 class="h3-size" style="margin-block:10px">What holds most businesses back</h2>
        <p>${esc(s.problem)}</p>
      </div>
      <div class="card" style="background:var(--ink);color:var(--body-dark);border-color:var(--line-dark)">
        <p class="label" style="color:var(--mint)">Our solution</p>
        <h2 class="h3-size" style="margin-block:10px;color:#fff">${esc(s.benefit)}</h2>
        <p>${esc(s.solution)}</p>
      </div>
    </div>
  </div>
</section>

<section class="sec paper">
  <div class="wrap">
    <div class="two-col" data-r>
      <div>
        <p class="label">Business benefits</p>
        <h2 class="h3-size" style="margin:8px 0 18px">Why teams choose Detaillz</h2>
        <ul class="deliv-list">${s.benefits.map(b => `<li>${ICONS.check}<span>${esc(b)}</span></li>`).join('')}</ul>
      </div>
      <div>
        <p class="label">Deliverables</p>
        <h2 class="h3-size" style="margin:8px 0 18px">What is included in scope</h2>
        <ul class="deliv-list">${s.deliverables.map(d => `<li>${ICONS.check}<span>${esc(d)}</span></li>`).join('')}</ul>
        <p class="small muted" style="margin-top:14px">Starting price: <strong>${esc(s.priceLabel)}</strong> (USD). Exact scope and price are always agreed in writing before work begins.</p>
      </div>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Related concept project</p><h2>${esc(concept.name)}</h2><p class="lead">${esc(concept.subtitle)}</p></div>
      <div class="side"><span class="badge amber diamond">Concept · Fictional business</span></div>
    </div>
    <article class="case" data-r>
      <div class="shot"><span class="pic${concept.img.includes('automation-setup') ? ' is-contain' : ''}"><img${concept.isScreen ? ' class="screen"' : ''} src="${base}${concept.img}" alt="${esc(concept.alt)}" loading="lazy"></span></div>
      <div class="body">
        <dl>
          <div><dt>Brief</dt><dd>${esc(concept.brief)}</dd></div>
          <div><dt>Approach</dt><dd>${esc(concept.approach)}</dd></div>
          <div><dt>How we measure</dt><dd>${esc(concept.measure)}</dd></div>
        </dl>
        <a class="btn second" href="${base}work.html#case-${concept.id}">View full concept brief ${ICONS.arrow}</a>
      </div>
    </article>
  </div>
</section>

<section class="sec paper">
  <div class="wrap faq">
    <div data-r><p class="label">Service FAQ</p><h2 class="h3-size">Common questions</h2></div>
    <div class="qa" data-r>${s.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Explore more</p><h2 class="h3-size">Related ${esc(grp.title.toLowerCase())} services</h2></div></div>
    <div class="trio" data-r>
      ${related.map(r => `<div class="card hoverable" style="display:grid;gap:10px;align-content:start">
        <span class="icon">${ICONS[r.icon]}</span>
        <h3 class="h4-size">${esc(r.shortName)}</h3>
        <p class="small">${esc(r.desc)}</p>
        <a class="more" href="${r.slug}.html">View service ${ICONS.arrow}</a>
      </div>`).join('')}
    </div>
  </div>
</section>
${ctaBand(base, `Ready to scope ${s.shortName.toLowerCase()}?`)}`;

    const serviceSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.name,
      description: s.desc,
      provider: { '@type': 'Organization', name: SITE.name, url: SITE.domain },
      areaServed: 'Worldwide'
    };

    write(`services/${s.slug}.html`, layout({
      title: `${s.name} | Detaillz`,
      description: s.desc,
      canonical: `${SITE.domain}/services/${s.slug}.html`,
      base,
      current: 'services',
      schemas: [
        orgSchema(),
        serviceSchema,
        breadcrumbSchema([
          { name: 'Home', url: SITE.domain + '/' },
          { name: 'Services', url: SITE.domain + '/services.html' },
          { name: s.name, url: `${SITE.domain}/services/${s.slug}.html` }
        ])
      ],
      content
    }));
  }
};

// =========================================================================
// 4. WORK & CONCEPT PORTFOLIO (work.html)
// =========================================================================
const buildWork = () => {
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Work</p>
      <h1>Concept work, shown honestly</h1>
      <p class="lead">Every project here is a fictional concept built to show how we design, write, structure and measure real briefs. We never disguise concepts as client results.</p>
    </div>
    <div class="scene" data-scene="screens" data-images="img/scr-launch-website.webp,img/scr-online-store.webp,img/scr-ai-chat-assistant.webp" aria-hidden="true"></div>
  </div>
</header>

<section class="sec">
  <div class="wrap">
    <div class="filter-bar" role="region" aria-label="Filter concept projects">
      <div class="filter-group">
        <span class="filter-label">Industry:</span>
        <button type="button" class="filter-btn" data-filter-industry="all" aria-pressed="true">All</button>
        <button type="button" class="filter-btn" data-filter-industry="interiors" aria-pressed="false">Interiors</button>
        <button type="button" class="filter-btn" data-filter-industry="lighting" aria-pressed="false">Lighting</button>
        <button type="button" class="filter-btn" data-filter-industry="food" aria-pressed="false">Food</button>
        <button type="button" class="filter-btn" data-filter-industry="furniture" aria-pressed="false">Furniture</button>
        <button type="button" class="filter-btn" data-filter-industry="services" aria-pressed="false">Services</button>
      </div>
      <div class="filter-group">
        <span class="filter-label">Service:</span>
        <button type="button" class="filter-btn" data-filter-service="all" aria-pressed="true">All</button>
        <button type="button" class="filter-btn" data-filter-service="websites" aria-pressed="false">Websites</button>
        <button type="button" class="filter-btn" data-filter-service="ecommerce" aria-pressed="false">E-commerce</button>
        <button type="button" class="filter-btn" data-filter-service="branding" aria-pressed="false">Branding</button>
        <button type="button" class="filter-btn" data-filter-service="seo" aria-pressed="false">SEO</button>
        <button type="button" class="filter-btn" data-filter-service="automation" aria-pressed="false">Automation</button>
        <button type="button" class="filter-btn" data-filter-service="artificial-intelligence" aria-pressed="false">AI</button>
      </div>
    </div>
    <p class="small muted" id="work-count" aria-live="polite" style="margin-bottom:20px">Showing all 6 concept projects</p>

    <ul class="work">
      ${PROJECTS.map(pr => `
        <li class="${pr.size}" data-project data-industry="${pr.industry}" data-service="${pr.services.join(',')}" data-r>
          <a class="shot tilt" href="#case-${pr.id}">
            <span class="pic${pr.img.includes('automation-setup') ? ' is-contain' : ''}"><img${pr.isScreen ? ' class="screen"' : ''} src="${pr.img}" alt="${esc(pr.alt)}" loading="lazy"></span>
          </a>
          <div class="cap">
            <div><h3>${esc(pr.name)}</h3><p>${esc(pr.subtitle)} · ${esc(pr.industryLabel)}</p></div>
            <span class="badge amber diamond">Concept</span>
          </div>
        </li>`).join('')}
    </ul>

    <div class="card empty" id="work-empty" hidden style="margin-top:24px">
      <span class="icon">${ICONS.search}</span>
      <div><h3>No concept matches those filters</h3><p>Try clearing one of the filters to view all six concept projects.</p><button type="button" class="btn second" id="work-reset">Reset filters</button></div>
    </div>
  </div>
</section>

<section class="sec paper" id="cases-t">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Full concept briefs</p><h2>Challenge, solution &amp; measurement</h2><p class="lead">No revenue, traffic or conversion percentages are claimed because every business below is fictional.</p></div>
    </div>
    ${PROJECTS.map((pr, idx) => `
      <article class="case" id="case-${pr.id}" data-r>
        <div class="shot"><span class="pic${pr.img.includes('automation-setup') ? ' is-contain' : ''}"><img${pr.isScreen ? ' class="screen"' : ''} src="${pr.img}" alt="${esc(pr.alt)}" loading="lazy"></span></div>
        <div class="body">
          <div class="case-num-row">
            <span class="case-idx">0${idx + 1}</span>
            <div>
              <span class="badge amber diamond" style="margin-bottom:8px">Concept study · ${esc(pr.industryLabel)}</span>
              <h3>${esc(pr.name)}: ${esc(pr.subtitle)}</h3>
            </div>
          </div>
          <dl>
            <div><dt>Design challenge</dt><dd>${esc(pr.brief)}</dd></div>
            <div><dt>Proposed solution</dt><dd>${esc(pr.approach)}</dd></div>
            <div><dt>Deliverables</dt><dd><ul>${pr.deliverables.map(d => `<li>${esc(d)}</li>`).join('')}</ul></dd></div>
            <div><dt>Measurement strategy</dt><dd>${esc(pr.measure)}</dd></div>
          </dl>
          <a class="btn second" href="build.html?service=${pr.services[0]}">Estimate a project like this ${ICONS.arrow}</a>
        </div>
      </article>`).join('')}
  </div>
</section>
${ctaBand('', 'Have a real brief of your own? Tell us about it.')}`;

  write('work.html', layout({
    title: 'Work & concept case studies | Detaillz',
    description: 'Explore all six Detaillz concept projects—Oak & Alder, Lumen, Harbour Movers, Corner Crumb Bakery, Ridgewell and Enquiry Workflow—honestly labelled with no fake metrics.',
    canonical: `${SITE.domain}/work.html`,
    current: 'work',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Work', url: SITE.domain + '/work.html' }])],
    scripts: ['js/scene.js', 'js/work.js'],
    content
  }));
};

// =========================================================================
// 5. DETAILLZ STUDIO INTERACTIVE DEMO (studio.html)
// =========================================================================
const buildStudio = () => {
  const content = `
<header class="page">
  <div class="wrap page-split-wide">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Detaillz Studio</p>
      <span class="badge amber diamond">In development · Interactive demo</span>
      <h1>You approve. The routine runs itself.</h1>
      <p class="lead">One calm workspace for planning, creating, approving, scheduling and reporting on social media—with clearly labelled sample data below.</p>
      <div class="btns">
        <a class="btn lg" href="#demo-workspace">Try interactive demo ${ICONS.arrow}</a>
        <a class="btn second lg" href="contact.html#need-studio">Request early access</a>
      </div>
    </div>
    <div class="card ink" style="align-self:center">
      <p class="label">Honest status</p>
      <h2 class="h4-size" style="margin:8px 0">Demo only — not live yet</h2>
      <p class="small">This page is an interactive front-end preview built from our Studio planning specification. No real social accounts are connected and nothing posts live. The original standalone simulator HTML file was not included in the uploaded archive; this demo preserves and expands the planned Studio workflows.</p>
    </div>
  </div>
</header>

<section class="sec" id="demo-workspace" aria-labelledby="demo-h">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Interactive walkthrough</p><h2 id="demo-h">Explore Detaillz Studio</h2><p class="lead">Click through the sidebar views, toggle publishing modes, test the approval queue with Undo, filter sample leads, or preview the white-label theme contract.</p></div>
    </div>

    <div class="studio-shell" id="studio-demo" role="region" aria-label="Interactive Detaillz Studio sample workspace">
      <aside class="studio-side">
        <div class="studio-brand">
          <img src="img/brand/detaillz-symbol-reversed.png" alt="Detaillz symbol" width="28" height="28">
          <span id="studio-brand-name">Detaillz Studio</span>
        </div>
        <div class="studio-nav" role="tablist" aria-label="Studio demo modules">
          <button type="button" role="tab" data-studio-tab="overview" aria-selected="true">Overview</button>
          <button type="button" role="tab" data-studio-tab="approvals" aria-selected="false">Approvals</button>
          <button type="button" role="tab" data-studio-tab="calendar" aria-selected="false">Content calendar</button>
          <button type="button" role="tab" data-studio-tab="leads" aria-selected="false">Leads CRM</button>
          <button type="button" role="tab" data-studio-tab="reports" aria-selected="false">Reports</button>
          <button type="button" role="tab" data-studio-tab="whitelabel" aria-selected="false">White-label</button>
        </div>
        <div class="studio-side-foot">
          <strong>Sample data mode</strong><br>
          Changes stay in your browser session only. Production app uses role-based permissions.
        </div>
      </aside>
      <div class="studio-main" id="studio-view" role="tabpanel" aria-live="polite"></div>
    </div>
  </div>
</section>

<section class="sec paper">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Planned architecture</p><h2>Built for agencies, teams &amp; business owners</h2><p class="lead">Core modules defined in our Studio application specification.</p></div>
    </div>
    <div class="trio" data-r>
      <div class="card"><span class="icon">${ICONS.bot}</span><h3 class="h4-size">AI content creation</h3><p>Draft captions, ideas and multi-format repurposing for Reels, Shorts, LinkedIn, X and Google Business updates.</p></div>
      <div class="card"><span class="icon">${ICONS.shield}</span><h3 class="h4-size">Role-based approvals</h3><p>Separate Owner, Project Manager, Team Member and Client views. Nothing schedules without required approval.</p></div>
      <div class="card"><span class="icon">${ICONS.palette}</span><h3 class="h4-size">White-label workspaces</h3><p>Hand over under your client’s logo and primary colour while keeping typography, layout and status contrast locked.</p></div>
      <div class="card"><span class="icon">${ICONS.workflow}</span><h3 class="h4-size">Publishing schedules</h3><p>Choose <em>I approve</em>, <em>Auto in 24h</em> or <em>Auto-Pilot</em> per workspace so autonomy always matches trust.</p></div>
      <div class="card"><span class="icon">${ICONS.user}</span><h3 class="h4-size">Enquiries &amp; leads</h3><p>Keep website, Instagram and WhatsApp enquiries alongside content schedules in one searchable inbox.</p></div>
      <div class="card"><span class="icon">${ICONS.search}</span><h3 class="h4-size">Plain-language reports</h3><p>Every monthly report ends with three clear notes: what worked, what needs attention and what to make next.</p></div>
    </div>
  </div>
</section>

<section class="sec ink">
  <div class="wrap studio-split">
    <div class="txt" data-r>
      <p class="label">Concept reference</p>
      <h2>Calm operations, at a glance</h2>
      <p>The public marketing website stays separate from the Studio application. When Studio launches, authenticated workspaces will protect client records, internal prompts and role permissions on secure server infrastructure.</p>
      <a class="btn lg" href="contact.html#need-studio">Join the early-access list ${ICONS.arrow}</a>
    </div>
    <div data-r>
      <img src="img/studio-concept-v1.png" alt="Detaillz Studio concept UI reference" width="1280" height="720" loading="lazy" style="border-radius:16px;border:1px solid var(--line-dark-strong)">
    </div>
  </div>
</section>`;

  write('studio.html', layout({
    title: 'Detaillz Studio (Interactive Demo) | Detaillz',
    description: 'Explore an interactive demo of Detaillz Studio—our upcoming AI-first social media operations workspace with approvals, content calendar, CRM and white-label presets.',
    canonical: `${SITE.domain}/studio.html`,
    current: 'studio',
    robots: 'index, follow',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Studio', url: SITE.domain + '/studio.html' }])],
    scripts: ['js/studio-demo.js'],
    content
  }));
};

// =========================================================================
// 6. PRICING (pricing.html)
// =========================================================================
const buildPricing = () => {
  const pricingFaqs = [
    ['Can I change or cancel my plan?', 'Yes. Upgrade, downgrade or cancel any time. Changes take effect from your next billing period.'],
    ['Are there setup fees or hidden charges?', 'No. Anything outside your monthly plan is quoted in writing first and only starts after you approve.'],
    ['How does the 15% yearly discount work?', 'Choosing yearly billing reduces the monthly rate by 15%: Starter $425/mo ($5,100/yr), Growth $1,020/mo ($12,240/yr), Scale $2,125/mo ($25,500/yr).'],
    ['What is not included in monthly plans?', 'Paid ad spend paid to Google/Meta, paid third-party software licences, custom font licences (such as Varien commercial licensing) and large one-off builds are quoted separately.'],
    ['What counts as a task?', 'One clearly defined piece of work, such as updating a page, designing a set of social graphics or fixing a form.']
  ];

  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Pricing</p>
      <h1>Know the price before we start</h1>
      <p class="lead">Hire the whole team by the month, or choose a fixed starting package. All prices in US dollars, agreed in writing before work begins.</p>
      <div class="btns">
        <a class="btn lg" href="build.html">Build your project ${ICONS.arrow}</a>
        <a class="btn second lg" href="#packages">One-off packages</a>
      </div>
    </div>
    <div class="scene" data-scene="towers" aria-hidden="true"></div>
  </div>
</header>

<section class="sec paper" id="plans">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Monthly plans</p><h2>Hire the whole team by the month</h2><p class="lead">No contract and no setup fee. Toggle yearly billing to save 15%.</p></div>
      <div class="side">
        <div class="seg" data-billing-toggle role="group" aria-label="Billing period">
          <button type="button" data-bill="month" aria-pressed="true">Monthly</button>
          <button type="button" data-bill="year" aria-pressed="false">Yearly, save 15%</button>
        </div>
      </div>
    </div>
    <div class="plans" data-r>${renderPlans()}</div>
    <div class="plans-foot">
      <p class="small muted">Third-party ad spend, domain renewals and paid software licences are billed directly to your accounts.</p>
      <a class="more" href="${SITE.catalogueUrl}">Browse the task catalogue ${ICONS.arrow}</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Compare plans</p><h2>Side-by-side plan inclusions</h2></div></div>
    <div class="compare-wrap" data-r>
      <table class="compare-tbl">
        <thead><tr><th>Feature</th><th>Starter ($500/mo)</th><th class="feat">Growth ($1,200/mo)</th><th>Scale ($2,500/mo)</th></tr></thead>
        <tbody>
          <tr><td>Website care &amp; updates</td><td class="yes">✓ Included</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>Hosting &amp; domain management</td><td class="yes">✓ Included</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>Design &amp; content tasks</td><td>2 / month</td><td class="feat">6 / month</td><td>Unlimited (1 active at a time)</td></tr>
          <tr><td>SEO</td><td>Basic upkeep</td><td class="feat">Monthly improvements</td><td>Advanced &amp; local SEO</td></tr>
          <tr><td>Branding &amp; graphic design</td><td>Basic</td><td class="feat">Full</td><td>Full</td></tr>
          <tr><td>Social media management</td><td class="no">—</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>E-commerce or booking tweaks</td><td class="no">—</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>Email newsletter / campaigns</td><td class="no">—</td><td class="feat">Monthly newsletter</td><td>Campaigns &amp; automation</td></tr>
          <tr><td>Paid ads management (excl. ad spend)</td><td class="no">—</td><td class="feat no">—</td><td class="yes">✓ Included</td></tr>
          <tr><td>Automation &amp; AI workflows</td><td class="no">—</td><td class="feat no">—</td><td class="yes">✓ Included</td></tr>
          <tr><td>Strategy call &amp; dedicated manager</td><td class="no">—</td><td class="feat no">—</td><td class="yes">✓ Monthly call + manager</td></tr>
          <tr><td>Support level</td><td>Email</td><td class="feat">Priority</td><td>Priority &amp; phone</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="sec paper" id="packages">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">One-off packages</p><h2>Single projects, fixed starting prices</h2><p class="lead">Starting points in USD. Final scope and pricing are confirmed in writing before work starts.</p></div>
    </div>
    <ul class="packs">
      ${PACKAGES.map(pk => `
        <li id="${pk.id}" data-r>
          <div class="card tilt">
            <div class="pic${pk.img.includes('automation-setup') ? ' is-contain' : ''}"><img src="${pk.img}" alt="${esc(pk.name)} concept preview" loading="lazy"></div>
            <div class="in">
              <h3 class="h4-size">${esc(pk.name)}</h3>
              <p class="from">${esc(pk.price)}</p>
              <p class="small">${esc(pk.desc)}</p>
              <ul>${pk.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
              <a class="more" href="build.html?service=${pk.serviceSlug}">Configure this package ${ICONS.arrow}</a>
            </div>
          </div>
        </li>`).join('')}
    </ul>
    <p class="caption" style="margin-top:20px">Mockup screens show fictional concept businesses, not completed client work.</p>
  </div>
</section>

<section class="sec">
  <div class="wrap faq">
    <div data-r><p class="label">Pricing FAQ</p><h2>Clear answers, no fine print</h2></div>
    <div class="qa" data-r>${pricingFaqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>
${ctaBand('')}`;

  write('pricing.html', layout({
    title: 'Pricing | Detaillz',
    description: 'Monthly plans from $500/mo (15% off yearly) and one-off packages from $800 USD. Transparent inclusions, comparison table and no hidden fees.',
    canonical: `${SITE.domain}/pricing.html`,
    current: 'pricing',
    schemas: [
      orgSchema(),
      breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Pricing', url: SITE.domain + '/pricing.html' }]),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pricingFaqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ],
    scripts: ['js/scene.js'],
    content
  }));
};

// =========================================================================
// 7. SIGNATURE PROJECT CONFIGURATOR (build.html)
// =========================================================================
const buildConfigurator = () => {
  const content = `
<header class="page">
  <div class="wrap page-single">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Build your project</p>
      <h1>Build your project</h1>
      <p class="lead">Configure your goals, services and timeline in six short steps. See published starting prices instantly—no account required.</p>
    </div>
  </div>
</header>

<section class="sec paper">
  <div class="wrap" id="project-configurator">
    <div class="cfg-steps" id="cfg-stepper" role="navigation" aria-label="Project configurator steps"></div>
    <div class="cfg-layout">
      <div>
        <div class="cfg-card" id="cfg-panel"></div>
        <div class="cfg-card done" id="cfg-done" tabindex="-1" hidden>
          <div data-cfg-sent>
            <span class="badge ok dot" style="margin-bottom:12px">Request accepted</span>
            <h2>Project request received</h2>
            <div class="ref-box" data-cfg-ref hidden></div>
            <p class="lead">Thank you. A real person will review your configured project and reply within one business day with a written scope and confirmed quotation.</p>
          </div>
          <div data-cfg-unsent>
            <span class="badge warn diamond" style="margin-bottom:12px">Not sent automatically</span>
            <h2>Copy or email your project summary</h2>
            <p data-cfg-reason class="muted" style="margin-bottom:10px"></p>
            <p>Your configured project is safely preserved below. Copy it or open it directly in your email app to send to <strong>${SITE.email}</strong>.</p>
            <div class="btns" style="margin-top:16px">
              <button type="button" class="btn" data-cfg-copy>Copy summary</button>
              <a class="btn second" data-cfg-mail href="mailto:${SITE.email}">Open in email</a>
              <button type="button" class="btn second" data-cfg-edit>Edit details</button>
            </div>
          </div>
          <pre class="msg"></pre>
        </div>
      </div>

      <aside class="cfg-summary" aria-label="Live project summary">
        <h3>Project summary</h3>
        <div id="cfg-summary-body"></div>
      </aside>
    </div>
  </div>
</section>`;

  write('build.html', layout({
    title: 'Build your project | Detaillz',
    description: 'Configure your website, online store, branding, SEO, automation or AI assistant in six steps. See published starting prices and request a written quotation.',
    canonical: `${SITE.domain}/build.html`,
    current: 'build',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Build your project', url: SITE.domain + '/build.html' }])],
    scripts: ['js/configurator.js'],
    showMobileBar: false,
    content
  }));
};

// =========================================================================
// 8. ABOUT (about.html)
// =========================================================================
const buildAbout = () => {
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> About</p>
      <h1>Obsessed with the small things that make growth big</h1>
      <p class="lead">Detaillz is an AI-first digital studio. Autonomous tools handle the repetitive work, people approve what matters, and clients retain ownership.</p>
    </div>
    <div class="scene" data-scene="field" aria-hidden="true"></div>
  </div>
</header>
<section class="sec">
  <div class="wrap">
    <div class="paths" data-r>
      <div class="card path ink">
        <span class="badge dark-soft">Mission (proposed)</span>
        <h2 class="h3-size">Give every small business the digital presence of a company with a full team, without asking the owner to learn tech.</h2>
      </div>
      <div class="card path">
        <span class="badge">Vision (proposed)</span>
        <h2 class="h3-size">Business owners approve the work that matters, and the routine runs itself.</h2>
      </div>
    </div>
  </div>
</section>
<section class="sec paper">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Why Detaillz exists</p><h2>Built around detail, autonomy and ownership</h2></div></div>
    <div class="trio" data-r>
      <div class="card"><span class="icon">${ICONS.ruler}</span><h3 class="h4-size">Detail</h3><p>Craft you can see in load speed, typography, contrast, spacing and how cleanly a form works on a phone.</p></div>
      <div class="card"><span class="icon">${ICONS.bot}</span><h3 class="h4-size">Autonomy</h3><p>AI handles repetitive drafting, filing and triage around the clock—never publishing important brand messages without human sign-off.</p></div>
      <div class="card"><span class="icon">${ICONS.key}</span><h3 class="h4-size">Ownership</h3><p>Once paid for, websites, brand files and final deliverables belong to you. Take over management whenever you choose.</p></div>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="studio-split">
      <div class="txt" data-r>
        <p class="label">Honest studio standards</p>
        <h2>Human oversight on every AI workflow</h2>
        <p>We do not hide behind fake staff profiles, stock office photos or fabricated awards. Detaillz is a lean, focused studio pairing modern autonomous tooling with direct human accountability.</p>
        <p>Every enquiry is read by a person. Every quoted price is written before work starts. And every concept project on this website is clearly labelled until real clients approve publishing their names and results.</p>
        <div class="btns">
          <a class="btn" href="contact.html">Talk to us ${ICONS.arrow}</a>
          <a class="btn second" href="work.html">Inspect concept work</a>
        </div>
      </div>
      <div data-r>
        <img src="img/hero/hero-strategy.jpg" alt="Two Detaillz studio leads collaborating calmly over a laptop in natural daylight" width="900" height="675" loading="lazy" style="border-radius:16px;border:1px solid var(--line);width:100%;height:auto;object-fit:cover">
      </div>
    </div>
  </div>
</section>
<section class="sec ink">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Values (proposed)</p><h2>Four promises we keep</h2></div></div>
    <div class="quad" data-r>
      <div class="card"><span class="icon">${ICONS.receipt}</span><h3 class="h4-size">Say the price first</h3><p>Written scope, timeline and price before anything begins.</p></div>
      <div class="card"><span class="icon">${ICONS.user}</span><h3 class="h4-size">One person answers</h3><p>Talk directly to the team building your work.</p></div>
      <div class="card"><span class="icon">${ICONS.key}</span><h3 class="h4-size">You own what we build</h3><p>Final deliverables belong to you once paid.</p></div>
      <div class="card"><span class="icon">${ICONS.shield}</span><h3 class="h4-size">Proof, not promises</h3><p>We claim numbers only when genuinely measured.</p></div>
    </div>
  </div>
</section>
${ctaBand('')}`;

  write('about.html', layout({
    title: 'About | Detaillz',
    description: 'Detaillz is an AI-first digital studio guided by Detail, Autonomy and Ownership. Honest positioning with human oversight.',
    canonical: `${SITE.domain}/about.html`,
    current: 'about',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'About', url: SITE.domain + '/about.html' }])],
    scripts: ['js/scene.js'],
    content
  }));
};

// =========================================================================
// 9. BLOG & ARTICLES (blog.html + 3 preserved article URLs)
// =========================================================================
const buildBlog = () => {
  const feat = ARTICLES[0];
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Blog</p>
      <h1>Thoughts and practical guides</h1>
      <p class="lead">Short, jargon-free reads on websites, local search and automation for business owners.</p>
    </div>
    <div class="scene" data-scene="pages" aria-hidden="true"></div>
  </div>
</header>

<section class="sec">
  <div class="wrap">
    <a class="card blog-featured hoverable" href="${feat.slug}" data-r>
      <img src="${feat.img}" alt="${esc(feat.alt)}" width="720" height="540">
      <div class="in">
        <span class="badge">Featured · ${esc(feat.category)}</span>
        <h2>${esc(feat.title)}</h2>
        <p class="lead">${esc(feat.desc)}</p>
        <p class="caption">${esc(feat.date)} · ${esc(feat.readTime)}</p>
        <span class="more">Read article ${ICONS.arrow}</span>
      </div>
    </a>

    <div class="blog-tools">
      <div class="filter-group" role="group" aria-label="Filter articles by category">
        <button type="button" class="filter-btn" data-blog-filter="all" aria-pressed="true">All</button>
        <button type="button" class="filter-btn" data-blog-filter="Websites" aria-pressed="false">Websites</button>
        <button type="button" class="filter-btn" data-blog-filter="SEO" aria-pressed="false">SEO</button>
        <button type="button" class="filter-btn" data-blog-filter="Automation" aria-pressed="false">Automation</button>
      </div>
      <label class="sr" for="blog-search">Search articles</label>
      <input id="blog-search" class="blog-search" type="search" placeholder="Search guides...">
    </div>
    <p class="small muted" id="blog-count" aria-live="polite" style="margin-bottom:16px">Showing 3 articles</p>

    <div class="posts">
      ${ARTICLES.map(a => `
        <a class="card post hoverable" href="${a.slug}" data-article-cat="${esc(a.category)}" data-r>
          <span class="pic"><img src="${a.img}" alt="${esc(a.alt)}" width="720" height="540" loading="lazy"></span>
          <span class="in">
            <span class="caption">${esc(a.category)} · ${esc(a.date)} · ${esc(a.readTime)}</span>
            <h2>${esc(a.title)}</h2>
            <p class="small">${esc(a.desc)}</p>
            <span class="more">Read article ${ICONS.arrow}</span>
          </span>
        </a>`).join('')}
    </div>
    <p id="blog-empty" class="muted" hidden style="margin-top:20px">No articles match that search.</p>
  </div>
</section>
${ctaBand('')}`;

  write('blog.html', layout({
    title: 'Blog | Detaillz',
    description: 'Practical guides on website costs, local SEO and small-business automation from Detaillz.',
    canonical: `${SITE.domain}/blog.html`,
    current: 'blog',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Blog', url: SITE.domain + '/blog.html' }])],
    scripts: ['js/scene.js', 'js/blog.js'],
    content
  }));

  const bodies = {
    'website-cost.html': `<p>Website prices range from a few hundred dollars to tens of thousands. That is not because someone is hiding something. It is because the scope varies a lot.</p>
<h2>What drives the price</h2>
<ul><li><b>Number of pages and features.</b> A five-page brochure site is very different from a site with bookings, members or a shop.</li><li><b>Custom design versus a template.</b> Custom design takes more time but fits your brand cleanly.</li><li><b>Content.</b> Copywriting, photography and video add cost if you do not already have them.</li><li><b>Ongoing care.</b> Hosting, updates, backups and security are ongoing costs, not one-off.</li></ul>
<h2>Questions to ask any provider</h2>
<ul><li>What exactly is included, and what is not?</li><li>Who owns the site and content when it is finished?</li><li>Can I edit it myself afterwards?</li><li>What are the monthly or yearly costs after launch?</li></ul>
<h2>A practical way to budget</h2>
<p>Start with what the site needs to do for your business, such as collecting enquiries or selling products. Then price the smallest version that achieves that and grow it over time.</p>`,
    'local-seo-checklist.html': `<p>If you serve customers in a specific area, local search is one of the most valuable channels you have. These steps cover the basics.</p>
<h2>The checklist</h2>
<ol><li>Claim and complete your Google Business Profile.</li><li>Use the same name, address and phone number everywhere online.</li><li>Add your city or area to key page titles and headings.</li><li>Create a page for each main service you offer.</li><li>Ask happy customers for reviews and reply to them.</li><li>Make sure your site loads quickly on mobile.</li><li>Add helpful FAQs that answer real customer questions.</li><li>List your business in relevant local directories.</li></ol>
<h2>What to expect</h2>
<p>Local SEO builds over weeks and months. Track calls, direction requests and enquiries rather than only rankings.</p>`,
    'automate-first.html': `<p>Automation does not have to mean a big software project. Often a few simple workflows save hours every week.</p>
<h2>Good first candidates</h2>
<ol><li><b>Lead capture.</b> Send new form enquiries straight to your CRM and notify the right person.</li><li><b>Follow-up.</b> Automatic replies and reminders so no enquiry is forgotten.</li><li><b>Quotes and invoices.</b> Generate and send them from a template.</li><li><b>Appointment reminders.</b> Cut no-shows with automatic messages.</li><li><b>Reporting.</b> Pull sales and marketing numbers into one weekly summary.</li></ol>
<h2>How to choose</h2>
<p>List the tasks you repeat every week. Pick the one that takes the most time or has the most errors, automate it, then move to the next.</p>`
  };

  for (const a of ARTICLES) {
    const related = ARTICLES.filter(x => x.slug !== a.slug);
    const svc = SERVICES.find(s => s.slug === a.relatedService);
    const content = `
<div class="read-progress" id="read-progress" aria-hidden="true"></div>
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> <a href="blog.html">Blog</a> <span aria-hidden="true">/</span> ${esc(a.category)}</p>
      <h1>${esc(a.title)}</h1>
      <p class="lead">${esc(a.desc)}</p>
      <p class="small muted">${esc(a.date)} · ${esc(a.readTime)}</p>
    </div>
    <div class="scene" data-scene="pages" aria-hidden="true"></div>
  </div>
</header>
<section class="sec">
  <div class="wrap">
    <img class="cover" src="${a.img}" alt="${esc(a.alt)}" width="960" height="540">
    <article class="prose">
      ${bodies[a.slug]}
      <div class="card help" style="background:var(--paper)">
        <h3 class="h4-size">Need help with this?</h3>
        <p>Explore <a href="services/${svc.slug}.html">${esc(svc.name)}</a> or <a href="build.html?service=${svc.slug}">estimate your project</a>.</p>
      </div>
    </article>

    <div style="margin-top:var(--space-7);padding-top:var(--space-5);border-top:1px solid var(--line)">
      <h2 class="h3-size" style="margin-bottom:20px">Related articles</h2>
      <div class="two-col">
        ${related.map(r => `<a class="card post hoverable" href="${r.slug}"><span class="in"><span class="caption">${esc(r.category)} · ${esc(r.readTime)}</span><h3>${esc(r.title)}</h3><span class="more">Read article ${ICONS.arrow}</span></span></a>`).join('')}
      </div>
    </div>
  </div>
</section>
${ctaBand('')}`;

    write(a.slug, layout({
      title: `${a.title} | Detaillz`,
      description: a.desc,
      canonical: `${SITE.domain}/${a.slug}`,
      current: 'blog',
      ogType: 'article',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          { name: 'Home', url: SITE.domain + '/' },
          { name: 'Blog', url: SITE.domain + '/blog.html' },
          { name: a.title, url: `${SITE.domain}/${a.slug}` }
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: a.title,
          description: a.desc,
          datePublished: a.isoDate,
          image: `${SITE.domain}/${a.img}`,
          mainEntityOfPage: `${SITE.domain}/${a.slug}`,
          author: { '@type': 'Organization', name: SITE.name }
        }
      ],
      scripts: ['js/scene.js'],
      content
    }));
  }
};

// =========================================================================
// 10. CONTACT (contact.html — preserves 2-step quick form + link to configurator)
// =========================================================================
const buildContact = () => {
  const needs = [
    ['need-website', 'Design or redesign our website'],
    ['need-branding', 'Graphic design and branding'],
    ['need-marketing', 'Digital marketing to make more sales'],
    ['need-social', 'Social media content'],
    ['need-app', 'Build a mobile app'],
    ['need-store', 'Build an online store'],
    ['need-ai', 'Use artificial intelligence'],
    ['need-automation', 'Automate my business'],
    ['need-consulting', 'Technology advice'],
    ['need-seo', 'SEO and search visibility'],
    ['need-hosting', 'Hosting and domains'],
    ['need-studio', 'Early access to Detaillz Studio'],
    ['need-questions', 'I have questions, please get in touch']
  ];

  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Contact</p>
      <h1>Get a free estimate</h1>
      <p class="lead">Two quick steps. A real person reads every request and replies within one business day with a clear plan and written price.</p>
      <div class="btns">
        <a class="btn second" href="build.html">Need a detailed quote? Open Project Builder ${ICONS.arrow}</a>
      </div>
    </div>
    <div class="scene" data-scene="steps" aria-hidden="true"></div>
  </div>
</header>

<section class="sec paper">
  <div class="wrap contact">
    <div class="aside">
      <h2 class="h3-size">What happens next</h2>
      <ol class="steps-list">
        <li><b>We read it</b><span>A real person reviews what you need.</span></li>
        <li><b>We reply with a plan &amp; price</b><span>In writing, within one business day.</span></li>
        <li><b>You decide</b><span>No cost and no obligation until you approve.</span></li>
      </ol>
      <div class="card" style="padding:20px">
        <p><strong style="color:var(--ink)">Rather email?</strong><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
        <p style="margin-top:12px"><strong style="color:var(--ink)">Rather talk?</strong><br><a href="${SITE.bookingUrl}">Book a call</a></p>
        <p class="caption" style="margin-top:12px">Estimate request only — no payment is taken online.</p>
      </div>
    </div>

    <div>
      <form class="card form" id="estimate-form" novalidate>
        <div class="progress" aria-hidden="true"><i class="on"></i><i></i></div>
        <fieldset>
          <legend><span class="stepno">Step 1 of 2</span>What do you need?</legend>
          <div class="opts">
            ${needs.map(([id, val]) => `<label><input type="checkbox" id="${id}" name="need[]" value="${esc(val)}">${esc(val)}</label>`).join('')}
          </div>
          <p class="err" role="alert"></p>
          <button class="btn lg" type="button" data-next><span>Continue</span> ${ICONS.arrow}</button>
        </fieldset>

        <fieldset hidden>
          <legend><span class="stepno">Step 2 of 2</span>Where should we reply?</legend>
          <div class="fields">
            <label>Your name *<input id="est-name" name="name" autocomplete="name" required></label>
            <label>Email *<input id="est-email" name="email" type="email" autocomplete="email" required></label>
            <label>Phone (optional)<input id="est-phone" name="phone" type="tel" autocomplete="tel"></label>
            <label>Business name (optional)<input id="est-business" name="business" autocomplete="organization"></label>
            <label class="wide">Tell us about your project (optional)<textarea id="est-message" name="message" maxlength="5000" placeholder="Goals, current website link, timeline..."></textarea></label>
          </div>
          <label class="hp" aria-hidden="true">Leave this empty<input id="est-website" name="website" tabindex="-1" autocomplete="off"></label>
          <p class="err" role="alert"></p>
          <div class="btns">
            <button class="btn lg" type="submit"><span>Send my request</span> ${ICONS.arrow}</button>
            <button class="btn second lg" type="button" data-back>Back</button>
          </div>
          <p class="small muted" style="margin-top:14px">We use your details only to reply to this enquiry. See our <a href="privacy.html">privacy policy</a>.</p>
        </fieldset>
      </form>

      <div class="card form done" id="estimate-done" tabindex="-1" hidden>
        <div data-sent>
          <span class="badge ok dot" style="margin-bottom:12px">Request received</span>
          <h2>Request sent</h2>
          <div class="ref-box" data-ref hidden></div>
          <p class="lead">Thank you. We will reply within one business day with a clear plan and written price.</p>
        </div>
        <div data-unsent>
          <span class="badge warn diamond" style="margin-bottom:12px">Not sent automatically</span>
          <h2>Send via email instead</h2>
          <p data-reason class="muted" style="margin-bottom:10px"></p>
          <p>Your message is ready below. Copy it into an email to <strong>${SITE.email}</strong> or retry sending.</p>
          <pre class="msg"></pre>
          <div class="btns">
            <button class="btn" type="button" data-copy>Copy my request</button>
            <a class="btn second" data-mail href="mailto:${SITE.email}">Open in email</a>
            <button class="btn second" type="button" data-retry>Retry</button>
            <button class="btn second" type="button" data-edit>Edit it</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

  write('contact.html', layout({
    title: 'Get a free estimate | Detaillz',
    description: 'Request a free estimate from Detaillz in two quick steps. A real person replies within one business day with a clear plan and written price.',
    canonical: `${SITE.domain}/contact.html`,
    current: 'contact',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Contact', url: SITE.domain + '/contact.html' }])],
    scripts: ['js/scene.js', 'js/contact.js'],
    showMobileBar: false,
    content
  }));
};

// =========================================================================
// 11. LEGAL & 404 (privacy.html, terms.html, 404.html)
// =========================================================================
const buildLegalAnd404 = () => {
  write('privacy.html', layout({
    title: 'Privacy policy | Detaillz',
    description: 'What Detaillz collects, why, and how to request correction or deletion.',
    canonical: `${SITE.domain}/privacy.html`,
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Privacy policy', url: SITE.domain + '/privacy.html' }])],
    scripts: ['js/scene.js'],
    content: `
<header class="page"><div class="wrap"><div class="txt"><p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Legal</p><h1>Privacy policy</h1><p class="lead">What we collect, why, and how to have it removed.</p></div><div class="scene" data-scene="calm" aria-hidden="true"></div></div></header>
<section class="sec"><div class="wrap"><div class="prose">
<p>Last updated: December 2026. <em>Template notice carried forward from existing site — review with legal counsel before production launch, especially if analytics, cookies, CRM webhooks or online payments are added.</em></p>
<h2>Information we collect</h2><p>When you contact us, submit the estimate form or complete the project configurator, we collect the details you submit—such as your name, email, phone number, business name, selected services and project notes.</p>
<h2>Local browser storage</h2><p>The interactive project configurator stores your non-personal service selections locally in your browser (<code>localStorage</code>) so you do not lose progress on refresh. Personal contact details (name, email, phone) are not saved in local storage.</p>
<h2>How we use it</h2><ul><li>To respond to your enquiry and prepare written quotes.</li><li>To store a reference log of enquiries on our server so nothing is missed.</li><li>To prevent spam and duplicate submissions (using hashed rate-limit entries).</li></ul>
<h2>Sharing</h2><p>We do not sell your personal information. We share it only with service providers needed to operate email/hosting or where required by law.</p>
<h2>Your rights</h2><p>Ask to access, correct or delete your information by emailing <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
</div></div></section>`
  }));

  write('terms.html', layout({
    title: 'Terms and conditions | Detaillz',
    description: 'The ground rules for working with Detaillz.',
    canonical: `${SITE.domain}/terms.html`,
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Terms', url: SITE.domain + '/terms.html' }])],
    scripts: ['js/scene.js'],
    content: `
<header class="page"><div class="wrap"><div class="txt"><p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Legal</p><h1>Terms and conditions</h1><p class="lead">The ground rules for working with us.</p></div><div class="scene" data-scene="calm" aria-hidden="true"></div></div></header>
<section class="sec"><div class="wrap"><div class="prose">
<p>Last updated: December 2026. <em>Template notice carried forward from existing site — review with legal counsel before production launch.</em></p>
<h2>Services &amp; estimates</h2><p>Estimates submitted through the website or project configurator are indicative starting points, not binding orders. Each project is governed by a written scope, price and timeline approved before work begins.</p>
<h2>Payment</h2><p>Payment terms are set out in each approved quotation or subscription agreement. Work may pause if invoices are overdue.</p>
<h2>Ownership</h2><p>On full payment, you own the final deliverables created for you. Third-party tools, platforms and font licences remain subject to their own terms.</p>
<h2>No guarantee of results</h2><p>Marketing and SEO outcomes depend on many factors outside our control. We commit to quality execution and honest reporting, not guaranteed rankings or sales figures.</p>
<h2>Limitation of liability</h2><p>To the extent permitted by law, our liability is limited to the amount you paid for the relevant service.</p>
<h2>Contact</h2><p>Questions about these terms: <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
</div></div></section>`
  }));

  write('404.html', layout({
    title: 'Page not found | Detaillz',
    description: 'This page could not be found.',
    canonical: `${SITE.domain}/404.html`,
    robots: 'noindex',
    scripts: ['js/scene.js'],
    content: `
<header class="page"><div class="wrap"><div class="txt"><p class="crumbs">Error 404</p><h1>We couldn&rsquo;t find that page</h1><p class="lead">The link may be old or mistyped. Use these shortcuts to get back on track.</p><div class="btns"><a class="btn lg" href="index.html">Go to home page ${ICONS.arrow}</a><a class="btn second lg" href="services.html">Browse services</a><a class="btn second lg" href="build.html">Build your project</a></div></div><div class="scene" data-scene="calm" aria-hidden="true"></div></div></header>`
  }));
};

// =========================================================================
// 12. SITEMAP & ROBOTS
// =========================================================================
const buildSeoFiles = () => {
  const today = '2026-12-22';
  const urls = [
    '/',
    '/services.html',
    ...SERVICES.map(s => `/services/${s.slug}.html`),
    '/work.html',
    '/studio.html',
    '/pricing.html',
    '/build.html',
    '/about.html',
    '/blog.html',
    ...ARTICLES.map(a => `/${a.slug}`),
    '/contact.html',
    '/privacy.html',
    '/terms.html'
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map(u => `  <url><loc>${SITE.domain}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')
  }\n</urlset>\n`;
  write('sitemap.xml', xml);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /storage/\nDisallow: /config/\nDisallow: /scripts/\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
};

buildIndex();
buildServicesHub();
buildServicePages();
buildWork();
buildStudio();
buildPricing();
buildConfigurator();
buildAbout();
buildBlog();
buildContact();
buildLegalAnd404();
buildSeoFiles();

console.log('Generated all 27 HTML pages + sitemap.xml + robots.txt successfully.');
