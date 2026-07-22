import random
import arcade

grid = 20
border = 10

#food definitions: (texture, points, probability weight)
FOOD_TYPES = [
    ("assets/textures/food.png", 1, 75),        # cookie
    ("assets/textures/apple.png", 2, 13),       # apple
    ("assets/textures/apple_green.png", 3, 8),  # green apple
    ("assets/textures/easter_egg.png", 4, 4)    # easter egg
]

def make_food(game_size, snake_list, poison_list):
    while True:
        x = random.randint((border // grid)+1, (game_size - border) // grid - 1) * grid
        y = random.randint((border // grid)+1, (game_size - border) // grid - 1) * grid

        #avoid snake
        if any(segment.center_x == x and segment.center_y == y for segment in snake_list):
            continue

        #avoid poison
        if any(poison.center_x == x and  poison.center_y == y for poison in poison_list):
            continue

        return x, y

def choose_food_type():
    textures = [f[0] for f in FOOD_TYPES]
    weights = [f[2] for f in FOOD_TYPES]

    texture = random.choices(textures, weights=weights, k=1)[0]

    for food in FOOD_TYPES:
        if food[0] == texture:
            return food

def create_food(food_list, game_size, snake_list, poison_list):
    x, y = make_food(game_size, snake_list, poison_list)

    texture, points, _ = choose_food_type()

    food = arcade.Sprite(texture, scale=.625)
    food.center_x = x
    food.center_y = y
    food.points = points

    food.is_special = points == 4
    food.sparkle_phase = random.uniform(0, 6.28)
    food_list.append(food)

    return food

def create_poison(poison_list, game_size, snake_list, food_list):
    while True:
        x = random.randint((border // grid) + 1, (game_size - border) // grid - 1) * grid
        y = random.randint((border // grid) + 1, (game_size - border) // grid - 1) * grid

        #avoid snake
        if any(segment.center_x == x and segment.center_y == y for segment in snake_list):
            continue

        # avoid food
        if any(food.center_x == x and food.center_y == y for food in food_list):
            continue

        # avoid other poison
        if any(poison.center_x == x and poison.center_y == y for poison in poison_list):
            continue

        poison = arcade.Sprite("assets/textures/poison.png", scale=.625)
        poison.center_x = x
        poison.center_y = y
        poison_list.append(poison)
        return poison
