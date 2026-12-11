export const GODOT_ARENA_GD = `extends Node2D

var score: int = 0
var wave: int = 1
var elapsed: float = 0.0
var spawn_timer: float = 0.7

@onready var player = $Player
@onready var bg_rect: TextureRect = $ParallaxFloor/FloorTexture
@onready var hud_label: Label = $CanvasLayer/HudLabel

func _ready() -> void:
\tvar tex_path = GameState.get_biome_texture_path()
\tif ResourceLoader.exists(tex_path):
\t\tbg_rect.texture = load(tex_path)
\t_spawn_initial_obstacles()
\tplayer.hp_changed.connect(_update_hud)
\tplayer.ammo_changed.connect(_on_ammo_changed)
\tplayer.died.connect(_on_player_died)
\t_update_hud(player.hp, player.max_hp)

func _process(delta: float) -> void:
\telapsed += delta
\twave = 1 + int(elapsed / 22.0)
\tspawn_timer -= delta
\tif spawn_timer <= 0.0:
\t\t_spawn_enemy()
\t\tspawn_timer = max(0.45, 1.4 - wave * 0.07)

func _spawn_initial_obstacles() -> void:
\tvar obs_textures = [
\t\tpreload("res://assets/sprites/obs_rock.png"),
\t\tpreload("res://assets/sprites/obs_tree.png"),
\t\tpreload("res://assets/sprites/obs_pillar.png"),
\t\tpreload("res://assets/sprites/obs_bush.png")
\t]
\tfor i in range(28):
\t\tvar ang = randf() * TAU
\t\tvar dist = 240.0 + randf() * 980.0
\t\tvar sp = Sprite2D.new()
\t\tsp.texture = obs_textures[i % obs_textures.size()]
\t\tsp.position = Vector2(cos(ang), sin(ang)) * dist
\t\tsp.scale = Vector2(0.55, 0.55)
\t\t$Obstacles.add_child(sp)

func _spawn_enemy() -> void:
\tvar kinds = ["goblin", "skeleton", "stalker", "lancer", "marksman", "brute", "bomber", "charger", "frost_mage", "summoner", "laser_eye", "volatile"]
\tvar max_idx = min(kinds.size(), 3 + wave * 2)
\tvar chosen = kinds[randi() % max_idx]
\tvar ang = randf() * TAU
\tvar e = CharacterBody2D.new()
\te.set_script(preload("res://scripts/Enemy.gd"))
\te.setup(chosen, 1.0 + (wave - 1) * 0.14)
\te.global_position = player.global_position + Vector2(cos(ang), sin(ang)) * 520.0
\te.defeated.connect(_on_enemy_defeated)
\t$Enemies.add_child(e)

func _on_enemy_defeated(points: int) -> void:
\tscore += points
\tGameState.best_score = max(GameState.best_score, score)
\t_update_hud(player.hp, player.max_hp)

func _on_ammo_changed(_c: int, _m: int, _r: bool) -> void:
\t_update_hud(player.hp, player.max_hp)

func _update_hud(hp: int, max_hp: int) -> void:
\thud_label.text = "Score: %d | Wave: %d | HP: %d/%d | Ammo: %d | Gun: %s" % [score, wave, hp, max_hp, player.ammo, GameState.current_weapon.to_upper()]

func _on_player_died() -> void:
\tget_tree().change_scene_to_file("res://scenes/MainMenu.tscn")

func _on_switch_weapon_pressed() -> void:
\tGameState.cycle_weapon()
\tplayer._refresh_weapon_sprite()
\t_update_hud(player.hp, player.max_hp)

func _on_dash_pressed() -> void:
\tplayer.trigger_dash()

func _on_reload_pressed() -> void:
\tplayer.trigger_reload()
`;

export const GODOT_ARENA_TSCN = `[gd_scene load_steps=5 format=3]

[ext_resource type="Script" path="res://scripts/Arena.gd" id="1_arena"]
[ext_resource type="Script" path="res://scripts/Player.gd" id="2_player"]
[ext_resource type="AudioStream" path="res://assets/audio/gunshot.wav" id="3_gun"]
[ext_resource type="AudioStream" path="res://assets/audio/reload.wav" id="4_reload"]

[sub_resource type="CircleShape2D" id="CircleShape2D_player"]
radius = 18.0

[node name="Arena" type="Node2D"]
script = ExtResource("1_arena")

[node name="ParallaxFloor" type="Node2D" parent="."]

[node name="FloorTexture" type="TextureRect" parent="ParallaxFloor"]
offset_left = -2400.0
offset_top = -2400.0
offset_right = 2400.0
offset_bottom = 2400.0
stretch_mode = 1

[node name="Obstacles" type="Node2D" parent="."]

[node name="Enemies" type="Node2D" parent="."]

[node name="Player" type="CharacterBody2D" parent="."]
script = ExtResource("2_player")

[node name="Sprite2D" type="Sprite2D" parent="Player"]
scale = Vector2(0.45, 0.45)

[node name="CollisionShape2D" type="CollisionShape2D" parent="Player"]
shape = SubResource("CircleShape2D_player")

[node name="Camera2D" type="Camera2D" parent="Player"]

[node name="GunSfx" type="AudioStreamPlayer2D" parent="Player"]
stream = ExtResource("3_gun")

[node name="ReloadSfx" type="AudioStreamPlayer2D" parent="Player"]
stream = ExtResource("4_reload")

[node name="CanvasLayer" type="CanvasLayer" parent="."]

[node name="HudLabel" type="Label" parent="CanvasLayer"]
offset_left = 20.0
offset_top = 16.0
offset_right = 760.0
offset_bottom = 52.0
text = "Score: 0 | Wave: 1 | HP: 110/110"

[node name="SwitchGunBtn" type="Button" parent="CanvasLayer"]
offset_left = 1040.0
offset_top = 620.0
offset_right = 1240.0
offset_bottom = 684.0
text = "Switch Weapon"

[node name="DashBtn" type="Button" parent="CanvasLayer"]
offset_left = 860.0
offset_top = 620.0
offset_right = 1020.0
offset_bottom = 684.0
text = "Dash"

[connection signal="pressed" from="CanvasLayer/SwitchGunBtn" to="." method="_on_switch_weapon_pressed"]
[connection signal="pressed" from="CanvasLayer/DashBtn" to="." method="_on_dash_pressed"]
`;
