---
layout: page
title: Bimanual Pick-and-Place
description: Industry project with LG · Sep 2025 – Feb 2026
summary: Two arms work together to move a part between a slotted pallet and a table using policies trained in simulation.
img: assets/img/bimanual_pallet_to_table.jpg
importance: 2
---

<div class="bimanual">
  <link rel="stylesheet" href="{{ '/assets/projects/projects.css' | relative_url | bust_file_cache }}">
  <script defer src="{{ '/assets/projects/bimanual.js' | relative_url | bust_file_cache }}"></script>
  <p>Two Fairino FR5 arms move a part between a vertical slot in a pallet and a flat tabletop.</p>
  <div class="robot-demos" role="group" aria-label="Real robot demonstrations">
    <a class="demo" href="{{ '/assets/video/bimanual_pallet_to_table.mp4' | relative_url }}" aria-label="Play pallet to table, 45 seconds">
      <span class="demo-poster">
        <img src="{{ '/assets/img/bimanual_pallet_to_table.jpg' | relative_url }}" width="800" height="450" alt="">
        <time datetime="PT45S">0:45</time>
      </span>
      <span class="demo-label">Pallet to table</span>
    </a>
    <a class="demo" href="{{ '/assets/video/bimanual_table_to_pallet.mp4' | relative_url }}" aria-label="Play table to pallet, 1 minute 2 seconds">
      <span class="demo-poster">
        <img src="{{ '/assets/img/bimanual_table_to_pallet.jpg' | relative_url }}" width="800" height="450" alt="">
        <time datetime="PT1M2S">1:02</time>
      </span>
      <span class="demo-label">Table to pallet</span>
    </a>
  </div>
  <section class="task-breakdown" aria-labelledby="task-decomposition">
    <div class="task-heading">
      <h2 id="task-decomposition">Task decomposition</h2>
      <button type="button" id="switch-direction" aria-controls="transfer" hidden>Switch direction</button>
    </div>
    <figure class="transfer" id="transfer">
      <figcaption aria-live="polite" aria-atomic="true">
        <span>Pick from the pallet</span>
        <span>Place on the table</span>
      </figcaption>
      <ol>
        <li><img src="{{ '/assets/img/bimanual/in-pallet.jpg' | relative_url }}" width="538" height="436" alt="The part stands in a pallet slot.">Start</li>
        <li><img src="{{ '/assets/img/bimanual/at-pallet.jpg' | relative_url }}" width="557" height="413" alt="Both grippers hold the part at the pallet.">Grasp</li>
        <li><img src="{{ '/assets/img/bimanual/shared-pose.jpg' | relative_url }}" width="538" height="399" alt="Both arms hold the part between the pallet and table.">Shared pose</li>
        <li><img src="{{ '/assets/img/bimanual/at-table.jpg' | relative_url }}" width="538" height="399" alt="Both grippers hold the part at the table.">Release</li>
        <li><img src="{{ '/assets/img/bimanual/on-table.jpg' | relative_url }}" width="538" height="436" alt="The part lies flat on the table.">Finish</li>
      </ol>
    </figure>
  </section>
  <section class="simulation" aria-labelledby="training">
    <a class="demo" href="{{ '/assets/video/bimanual_sim.mp4' | relative_url }}" aria-label="Play training in simulation, 1 minute 10 seconds">
      <span class="demo-poster">
        <img src="{{ '/assets/img/bimanual_sim.jpg' | relative_url }}" width="800" height="420" alt="">
        <time datetime="PT1M10S">1:10</time>
      </span>
    </a>
    <div>
      <h2 id="training">Training in simulation</h2>
      <p>I trained a pick policy and a place policy for each location using reinforcement learning in Isaac Lab. The shared pose lets me pair them in either direction.</p>
    </div>
  </section>
  <section class="control-flow" aria-labelledby="control-flow">
    <h2 id="control-flow">High-level control flow</h2>
    <div class="control-loop" role="img" aria-label="The pick or place policy sends a combined action to the bimanual controller. It sends six joint targets to each Fairino FR5 arm through a ROS 2 SDK wrapper and one target to each OnRobot RG6 gripper through ros2_control. The controller combines the measured arm and gripper states and returns them to the policy.">
      <div class="flow-node flow-policy">
        <strong>Policy</strong>
        Pick or place
      </div>
      <div class="flow-signals flow-combined">
        <span title="combined_cmd"><span>Combined </span>command</span>
        <span title="combined_state"><span>Combined </span>state</span>
      </div>
      <div class="flow-node flow-controller">
        <strong>Bimanual controller</strong>
        Sends 6 joint targets per arm and 1 per gripper. Combines their states for the policy.
      </div>
      <div class="flow-signals flow-arm">
        <span title="arm_cmd"><span>Arm </span>command</span>
        <span title="arm_state"><span>Arm </span>state</span>
      </div>
      <div class="flow-node flow-arms">
        <strong>2 Fairino FR5 arms</strong>
        ROS 2 SDK wrapper
        <span>fairino_sdk_driver</span>
      </div>
      <div class="flow-signals flow-grip">
        <span title="gripper_cmd"><span>Gripper </span>command</span>
        <span title="gripper_state"><span>Gripper </span>state</span>
      </div>
      <div class="flow-node flow-grippers">
        <strong>2 OnRobot RG6 grippers</strong>
        <span>onrobot ros2_control</span>
      </div>
    </div>
  </section>
  <dialog class="demo-player" aria-labelledby="demo-title">
    <div>
      <h2 id="demo-title"></h2>
      <button type="button" aria-label="Close video" autofocus>×</button>
    </div>
    <video controls muted playsinline preload="none" aria-labelledby="demo-title"></video>
  </dialog>
</div>
