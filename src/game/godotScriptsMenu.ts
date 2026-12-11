export const GODOT_MAIN_MENU_GD = `extends Control

@onready var best_label: Label = $VBox/BestScoreLabel

func _ready() -> void:
\tbest_label.text = "Best Score: %d" % GameState.best_score

func _on_start_pressed() -> void:
\tget_tree().change_scene_to_file("res://scenes/Arena.tscn")

func _on_stage_next_pressed() -> void:
\tGameState.selected_stage = (GameState.selected_stage + 1) % 7
\t$VBox/StageLabel.text = "Selected Stage: %d" % GameState.selected_stage
`;

export const GODOT_MAIN_MENU_TSCN = `[gd_scene load_steps=3 format=3]

[ext_resource type="Script" path="res://scripts/MainMenu.gd" id="1_menu"]
[ext_resource type="Texture2D" path="res://assets/sprites/player_rifle.png" id="2_hero"]

[node name="MainMenu" type="Control"]
layout_mode = 3
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
grow_horizontal = 2
grow_vertical = 2
script = ExtResource("1_menu")

[node name="ColorRect" type="ColorRect" parent="."]
layout_mode = 1
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
color = Color(0.07, 0.09, 0.08, 1)

[node name="VBox" type="VBoxContainer" parent="."]
layout_mode = 1
anchors_preset = 8
anchor_left = 0.5
anchor_top = 0.5
anchor_right = 0.5
anchor_bottom = 0.5
offset_left = -180.0
offset_top = -150.0
offset_right = 180.0
offset_bottom = 150.0
alignment = 1

[node name="HeroIcon" type="TextureRect" parent="VBox"]
custom_minimum_size = Vector2(96, 96)
layout_mode = 2
texture = ExtResource("2_hero")
stretch_mode = 5

[node name="Title" type="Label" parent="VBox"]
layout_mode = 2
text = "Boundless Gunner — Godot 4.7.2"
horizontal_alignment = 1

[node name="BestScoreLabel" type="Label" parent="VBox"]
layout_mode = 2
text = "Best Score: 0"
horizontal_alignment = 1

[node name="StageLabel" type="Label" parent="VBox"]
layout_mode = 2
text = "Selected Stage: 1"
horizontal_alignment = 1

[node name="StartBtn" type="Button" parent="VBox"]
custom_minimum_size = Vector2(0, 48)
layout_mode = 2
text = "Start Battle"

[node name="StageBtn" type="Button" parent="VBox"]
custom_minimum_size = Vector2(0, 42)
layout_mode = 2
text = "Switch Stage / Biome"

[connection signal="pressed" from="VBox/StartBtn" to="." method="_on_start_pressed"]
[connection signal="pressed" from="VBox/StageBtn" to="." method="_on_stage_next_pressed"]
`;
