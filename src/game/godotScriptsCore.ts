export const GODOT_PROJECT_FILE = `; Engine configuration file.
; Best edited using the editor UI and not directly,
; since the parameters that go here are not all obvious.
;
; Format:
;   [section] ; section goes between []
;   param=value ; assign values to parameters

config_version=5

[application]

config/name="Boundless Gunner"
run/main_scene="res://scenes/MainMenu.tscn"
config/features=PackedStringArray("4.7", "Forward Plus")
config/icon="res://assets/sprites/player_rifle.png"

[autoload]

GameState="*res://scripts/GameState.gd"

[display]

window/size/viewport_width=1280
window/size/viewport_height=720
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"
window/handheld/orientation=0

[input_devices]

pointing/emulate_touch_from_mouse=true
`;

export const GODOT_GAME_STATE_GD = `extends Node

var best_score: int = 0
var selected_stage: int = 1
var current_weapon: String = "rifle"
var weapon_fire_cooldown: float = 0.21
var weapon_damage: int = 28
var coins: int = 260
var gems: int = 20

const STAGE_BIOMES = {
\t1: "res://assets/backgrounds/biome_meadow.png",
\t2: "res://assets/backgrounds/biome_autumn_woods.png",
\t3: "res://assets/backgrounds/biome_frost_wastes.png",
\t4: "res://assets/backgrounds/biome_ashen_ruins.png",
\t5: "res://assets/backgrounds/biome_crimson_abyss.png",
\t6: "res://assets/backgrounds/biome_crimson_abyss.png",
\t0: "res://assets/backgrounds/biome_meadow.png"
}

func get_biome_texture_path() -> String:
\treturn STAGE_BIOMES.get(selected_stage, STAGE_BIOMES[1])

func cycle_weapon() -> void:
\tvar order = ["rifle", "shotgun", "smg", "railgun", "plasma_orb"]
\tvar idx = order.find(current_weapon)
\tcurrent_weapon = order[(idx + 1) % order.size()]
\tmatch current_weapon:
\t\t"rifle":
\t\t\tweapon_damage = 28
\t\t\tweapon_fire_cooldown = 0.21
\t\t"shotgun":
\t\t\tweapon_damage = 18
\t\t\tweapon_fire_cooldown = 0.62
\t\t"smg":
\t\t\tweapon_damage = 15
\t\t\tweapon_fire_cooldown = 0.11
\t\t"railgun":
\t\t\tweapon_damage = 68
\t\t\tweapon_fire_cooldown = 0.90
\t\t"plasma_orb":
\t\t\tweapon_damage = 46
\t\t\tweapon_fire_cooldown = 0.72
`;

export const GODOT_PLAYER_GD = `extends CharacterBody2D

@export var move_speed: float = 242.0
@export var max_hp: int = 110
@export var magazine_size: int = 22
@export var reload_duration: float = 0.68

var hp: int = 110
var ammo: int = 22
var reloading: bool = false
var reload_timer: float = 0.0
var fire_timer: float = 0.0
var dash_cooldown: float = 0.0
var dash_timer: float = 0.0
var dash_dir: Vector2 = Vector2.RIGHT
var touch_move_vector: Vector2 = Vector2.ZERO
var orbit_angle: float = 0.0

signal hp_changed(current: int, maximum: int)
signal ammo_changed(current: int, maximum: int, is_reloading: bool)
signal died

@onready var sprite: Sprite2D = $Sprite2D
@onready var sfx_gun: AudioStreamPlayer2D = $GunSfx
@onready var sfx_reload: AudioStreamPlayer2D = $ReloadSfx

func _ready() -> void:
\thp = max_hp
\tadd_to_group("player")
\t_refresh_weapon_sprite()

func _refresh_weapon_sprite() -> void:
\tvar tex_path = "res://assets/sprites/player_%s.png" % GameState.current_weapon
\tif ResourceLoader.exists(tex_path):
\t\tsprite.texture = load(tex_path)

func _physics_process(delta: float) -> void:
\torbit_angle += delta * 4.2
\tif dash_cooldown > 0.0:
\t\tdash_cooldown -= delta

\tif reloading:
\t\treload_timer -= delta
\t\tif reload_timer <= 0.0:
\t\t\treloading = false
\t\t\tammo = magazine_size
\t\t\temit_signal("ammo_changed", ammo, magazine_size, false)

\tvar input_vec = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
\tif touch_move_vector.length() > 0.05:
\t\tinput_vec = touch_move_vector.normalized()

\tif dash_timer > 0.0:
\t\tdash_timer -= delta
\t\tvelocity = dash_dir * move_speed * 2.75
\telse:
\t\tvelocity = input_vec * move_speed

\tmove_and_slide()

\tfire_timer = max(0.0, fire_timer - delta)
\tvar target = _find_nearest_enemy()
\tif target != null:
\t\tvar aim_angle = (target.global_position - global_position).angle()
\t\tsprite.rotation = aim_angle
\t\tif not reloading and fire_timer <= 0.0:
\t\t\t_fire_at(aim_angle)
\telif velocity.length() > 12.0:
\t\tsprite.rotation = velocity.angle()

func _find_nearest_enemy() -> Node2D:
\tvar best: Node2D = null
\tvar best_d = 430.0
\tfor e in get_tree().get_nodes_in_group("enemies"):
\t\tvar d = global_position.distance_to(e.global_position)
\t\tif d < best_d:
\t\t\tbest_d = d
\t\t\tbest = e
\treturn best

func _fire_at(angle: float) -> void:
\tfire_timer = GameState.weapon_fire_cooldown
\tammo -= 1
\temit_signal("ammo_changed", ammo, magazine_size, false)
\tif sfx_gun.stream:
\t\tsfx_gun.play()

\tvar bullet_script = preload("res://scripts/Bullet.gd")
\tvar count = 5 if GameState.current_weapon == "shotgun" else 1
\tvar spread = 0.42 if count > 1 else 0.04
\tfor i in range(count):
\t\tvar offset = (float(i) / max(1, count - 1) - 0.5) * spread if count > 1 else 0.0
\t\tvar b = Area2D.new()
\t\tb.set_script(bullet_script)
\t\tb.direction = Vector2.RIGHT.rotated(angle + offset)
\t\tb.damage = GameState.weapon_damage
\t\tb.global_position = global_position + b.direction * 24.0
\t\tget_parent().add_child(b)

\tif ammo <= 0:
\t\ttrigger_reload()

func trigger_reload() -> void:
\tif not reloading and ammo < magazine_size:
\t\treloading = true
\t\treload_timer = reload_duration
\t\temit_signal("ammo_changed", ammo, magazine_size, true)
\t\tif sfx_reload.stream:
\t\t\tsfx_reload.play()

func trigger_dash() -> void:
\tif dash_cooldown <= 0.0 and dash_timer <= 0.0:
\t\tdash_dir = velocity.normalized() if velocity.length() > 10.0 else Vector2.RIGHT.rotated(sprite.rotation)
\t\tdash_timer = 0.22
\t\tdash_cooldown = 3.2

func take_damage(amount: int) -> void:
\thp = max(0, hp - amount)
\temit_signal("hp_changed", hp, max_hp)
\tif hp <= 0:
\t\temit_signal("died")
`;

export const GODOT_BULLET_GD = `extends Area2D

var direction: Vector2 = Vector2.RIGHT
var speed: float = 880.0
var damage: int = 28
var life: float = 0.62

func _ready() -> void:
\tvar sp = Sprite2D.new()
\tsp.texture = preload("res://assets/sprites/bullet_player.png")
\tsp.rotation = direction.angle()
\tsp.scale = Vector2(0.55, 0.55)
\tadd_child(sp)
\tvar cs = CollisionShape2D.new()
\tvar shape = CircleShape2D.new()
\tshape.radius = 6.0
\tcs.shape = shape
\tadd_child(cs)
\tbody_entered.connect(_on_body_entered)

func _physics_process(delta: float) -> void:
\tposition += direction * speed * delta
\tlife -= delta
\tif life <= 0.0:
\t\tqueue_free()

func _on_body_entered(body: Node) -> void:
\tif body.is_in_group("enemies") and body.has_method("take_damage"):
\t\tbody.take_damage(damage)
\t\tqueue_free()
`;

export const GODOT_ENEMY_GD = `extends CharacterBody2D

var kind: String = "goblin"
var max_hp: int = 40
var hp: int = 40
var speed: float = 150.0
var contact_damage: int = 10
var score_value: int = 15
var attack_cd: float = 0.0
var sprite: Sprite2D

signal defeated(points: int)

func setup(enemy_kind: String, wave_scale: float) -> void:
\tkind = enemy_kind
\tmatch kind:
\t\t"brute":
\t\t\tmax_hp = int(142 * wave_scale); speed = 80.0; contact_damage = 26; score_value = 55
\t\t"skeleton":
\t\t\tmax_hp = int(68 * wave_scale); speed = 112.0; contact_damage = 16; score_value = 28
\t\t"stalker":
\t\t\tmax_hp = int(30 * wave_scale); speed = 220.0; contact_damage = 11; score_value = 22
\t\t"stage_boss":
\t\t\tmax_hp = int(900 * wave_scale); speed = 104.0; contact_damage = 30; score_value = 350
\t\t_:
\t\t\tmax_hp = int(35 * wave_scale); speed = 156.0; contact_damage = 10; score_value = 15
\thp = max_hp

func _ready() -> void:
\tadd_to_group("enemies")
\tsprite = Sprite2D.new()
\tvar tex_path = "res://assets/sprites/enemy_%s.png" % kind
\tif ResourceLoader.exists(tex_path):
\t\tsprite.texture = load(tex_path)
\tsprite.scale = Vector2(0.5, 0.5)
\tadd_child(sprite)
\tvar cs = CollisionShape2D.new()
\tvar circle = CircleShape2D.new()
\tcircle.radius = 28.0 if kind == "stage_boss" else 16.0
\tcs.shape = circle
\tadd_child(cs)

func _physics_process(delta: float) -> void:
\tattack_cd = max(0.0, attack_cd - delta)
\tvar player = get_tree().get_first_node_in_group("player")
\tif player == null:
\t\treturn
\tvar dir = (player.global_position - global_position).normalized()
\tsprite.rotation = dir.angle()
\tvelocity = dir * speed
\tmove_and_slide()
\tif global_position.distance_to(player.global_position) <= 36.0 and attack_cd <= 0.0:
\t\tplayer.take_damage(contact_damage)
\t\tattack_cd = 1.0

func take_damage(amount: int) -> void:
\thp -= amount
\tif hp <= 0:
\t\temit_signal("defeated", score_value)
\t\tqueue_free()
`;
