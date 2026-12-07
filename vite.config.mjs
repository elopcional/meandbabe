
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',

  publicDir: false,

  build: {
    outDir: 'dist',
    emptyOutDir: true,

    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        first: resolve(import.meta.dirname, 'first.html'),
        home: resolve(import.meta.dirname, 'HomeOurLittleWorld.html'),
        loveStory: resolve(import.meta.dirname, 'OurloveStory.html'),
        memories: resolve(import.meta.dirname, 'Memories&Galery.html'),
        loveLetters: resolve(import.meta.dirname, 'Loveletters.html'),
        dreams: resolve(import.meta.dirname, 'Ourdreams&bucketList.html'),
        playlist: resolve(import.meta.dirname, 'OurPlaylist.html'),
        specialDates: resolve(import.meta.dirname, 'OurSpecialDates.html'),
        questions: resolve(import.meta.dirname, 'QuestionsForTwo.html'),
        adventures: resolve(import.meta.dirname, 'advantures.html'),
        clickMe: resolve(import.meta.dirname, 'clicKme.html')
      }
    }
  }
});
