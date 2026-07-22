# Overview

Snake Game
Features:
- Multiple board sizes
- Progressive speed mode
- High Score System
- Pause System
- Sound Effects
- Graphics and texture

Use your arrow keys to move the snake in the direction you want it to go.
Your goal is to eat food. Each time you eat food, the snake will get longer.
For a more challenging play, use Progressive Mode - the snake gets faster every time you eat food.
Careful, poison will also appear. Game will end when you eat poison, run into a wall, or run into a part of the snake.

I wrote this software to create a game better than the original snake game, with better graphics, sound, and in the future, upgrades to gameplay.

[Software Demo Video](https://youtu.be/-I6x4pUBTtM)

# Development Environment

Used Visual Studio Code to write the program
Built with Python and Arcade
Import Random library (to be able to randomly place food)


# Useful Websites

* [About Arcade](https://api.arcade.academy/en/stable/)
* [Keyboard Events](https://api.arcade.academy/en/3.3.2/programming_guide/keyboard.html)
* [Python Arcade: Basic Concepts](https://www.youtube.com/watch?v=MulMdcddiog&list=PLP6KYkkXj-QbBP0He1Ot5wGgtPbR9hqxR)
* [Adding Score](https://api.arcade.academy/en/3.3.3/tutorials/platform_tutorial/step_10.html)
* [Dealing with Scores](https://www.youtube.com/watch?v=z3pdn54PnbM)
* [Adding Sound](https://api.arcade.academy/en/3.3.2/programming_guide/sound.html)
* [Adding Texture](https://api.arcade.academy/en/3.3.3/programming_guide/textures.html)
* [Rotating Head](https://learn.arcade.academy/en/latest/chapters/22_moving_sprites/moving_sprites.html)


# Future Work
* Make it so food doesn't appear on the snake -- DONE
* Multi-player
* Single player vs AI computer player
* Moving Food - food moves as you come within a certain distance from it
* Multiple Food with different point values
* Add randomized 'barriers'
* Level up - as the snake gets to a certain length, go to a different level with obstacles (walls) created.  You level up when your snake gets a certain body length
* Create it to play on mobile device or computer -- DONE

## Web version

The repository now includes a browser version in `index.html`, `styles.css`, and
`game.js`. It runs without a backend or build step and stores high scores in the
browser's local storage.

To test it locally, run this command from the project directory:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

### Deploy to Vercel

Import this Git repository at [vercel.com/new](https://vercel.com/new). Leave the
framework preset as **Other** and deploy with the repository root as the root
directory. Vercel will serve the static site directly; no build command or output
directory is required.
