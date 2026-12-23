# Home page batch animation

`batch.js` draws the "From dry materials to finished concrete" section on the home page. It is a canvas illustration, not to scale and not measured data.

`vendor/anime-5.0.1.trim.min.js` holds only the two parts of Anime.js that the section uses. To rebuild it:

    npm i animejs@5.0.1 esbuild
    echo "export{createTimeline,stagger}from'animejs';" > e.js
    npx esbuild e.js --bundle --minify --format=iife --global-name=anime --outfile=anime-5.0.1.trim.min.js

The library loads only when a visitor scrolls near the section. With reduced motion turned on, the section shows still pictures. If the library cannot load, it shows the finished slab.
