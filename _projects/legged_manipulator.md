---
layout: page
title: Legged Manipulator Pick-Up
description: Research internship, KAIST Robotics & AI Lab (Prof. Jemin Hwangbo) · Jan – Jun 2024
summary: A quadruped with an arm learns to find an object with its wrist camera, walk to it and pick it up in simulation.
img: assets/img/legged_vision_bar.jpg
importance: 3
---

<div class="legged">
  <link rel="stylesheet" href="{{ '/assets/projects/projects.css' | relative_url | bust_file_cache }}">
  <script defer src="{{ '/assets/projects/clips.js' | relative_url | bust_file_cache }}"></script>
  <p>The goal: a Unitree Go1 with a WidowX arm walks to an object and picks it up, seeing it only through a camera on its wrist. I trained the policies with reinforcement learning in Isaac Gym. All results are in simulation.</p>
  <div class="legged-lead">
    {% include clip.liquid name="legged_vision_bar" caption="The final policy finds a 4 × 4 × 12 cm bar, lines up its gripper and lifts it. Left: the object mask (top) and masked depth (bottom) from the wrist camera." %}
  </div>

  <section aria-labelledby="approach">
    <h2 id="approach">Approach: first move, then pick up</h2>
    <p>Learning everything at once is hard, so I split the problem in two. A low-level controller learns to walk while moving the arm. It is then frozen, and a high-level policy learns the task by sending it commands.</p>
    {% include legged/policy_stack.liquid %}
  </section>

  <section aria-labelledby="step-1">
    <h2 id="step-1"><span class="step-number">Step 1</span>Learn to walk and reach together</h2>
    <p>One policy for the whole body has to balance two competing objectives: following a walking command and reaching a hand target. There are many ways to approach this, such as tuning the rewards, using a curriculum or <a href="https://arxiv.org/abs/2210.10044">mixing the advantages</a> of the two objectives. I focused on the <strong>action space</strong>, meaning what the policy outputs, and compared two choices:</p>
    <ul>
      <li><strong>Joint targets:</strong> the policy outputs an angle for every leg and arm joint.</li>
      <li><strong>Foot and hand targets:</strong> the policy outputs where each foot and the hand should move, and inverse kinematics finds the joint angles.</li>
    </ul>
    <p>Both learned to walk when walking was the only objective. The difference appeared when I rewarded walking and reaching together. With joint targets, training settled on sitting still and reaching accurately. With foot and hand targets, the robot learned to do both, though it reached less accurately.</p>
    <div class="clip-row">
      {% include clip.liquid name="legged_joint_control" caption="Joint targets: told to walk at 1.5 m/s, this policy sits and only reaches." %}
      {% include clip.liquid name="legged_cartesian_control" caption="Foot and hand targets: under the same command, this policy walks and reaches." %}
    </div>
    <p class="bridge">The training curves show the same trade-off. Joint targets score higher on reaching but give up walking, while foot and hand targets keep both.</p>
    <div class="clip-row">
      <figure>
        <p class="plot-title">Objective 1: walking</p>
        {% include legged/speed_reaching.svg %}
      </figure>
      <figure>
        <p class="plot-title">Objective 2: reaching</p>
        {% include legged/reward_reaching.svg %}
      </figure>
    </div>
    <p class="caption">Both objectives were trained together. Higher is better in both plots. One training run per setting, traced from the original logs.</p>
  </section>

  <section aria-labelledby="step-2">
    <h2 id="step-2"><span class="step-number">Step 2</span>Make the arm precise</h2>
    <p>The robot could now walk and reach, but it rarely matched the commanded hand orientation, which grasping needs. Following <a href="https://arxiv.org/abs/2403.16967">Visual Whole-Body Control</a>, I let inverse kinematics move the arm and trained the policy to move only the legs, using joint targets. With reaching no longer competing with walking, joint targets worked well for the legs. The robot could then walk in any direction while the arm followed its own target.</p>
    <div class="clip-row four">
      {% include clip.liquid name="legged_walk_forward" caption="Forward, 1.5 m/s" %}
      {% include clip.liquid name="legged_walk_backward" caption="Backward, 1 m/s" %}
      {% include clip.liquid name="legged_walk_sideways" caption="Sideways, 1 m/s" %}
      {% include clip.liquid name="legged_walk_turn" caption="Turning, 1.5 rad/s" %}
    </div>
    <p class="bridge">This split had a cost: the legs no longer helped the arm. Rewarding the legs for bringing the hand closer to its target while standing restored that teamwork.</p>
    <div class="clip-row">
      {% include clip.liquid name="legged_reach_without" caption="Without the reward, the body stays level." %}
      {% include clip.liquid name="legged_reach_with" caption="With the reward, the body tilts to extend the arm’s reach." %}
    </div>
  </section>

  <section aria-labelledby="hierarchy">
    <h2 id="hierarchy">From moving to picking up</h2>
    <p>Steps 1 and 2 produced a controller that follows walking and hand commands. The question now is which commands to send, which makes this a <strong>hierarchical RL</strong> problem. I froze the low-level controller and trained a high-level policy on top of it, so the policy could focus on the task instead of relearning how to walk.</p>
    {% include legged/policy_stack.liquid frozen=true %}
  </section>

  <section aria-labelledby="step-3">
    <h2 id="step-3"><span class="step-number">Step 3</span>Pick up an object at a known pose</h2>
    <div class="step-split">
      <div>
        <p>I started with the simplest version of the task: a 3 cm cube whose true pose is given to the high-level policy.</p>
        <p>Rewards for approaching and lifting were not enough: the robot hovered its gripper near the cube and never grasped it. A contact reward between the two bridged the gap. The policy then reached a 100% average success rate and learned to retry after a miss.</p>
      </div>
      {% include clip.liquid name="legged_cube_retry" caption="The first grasp misses, so the robot tries again." %}
    </div>
  </section>

  <section aria-labelledby="step-4">
    <h2 id="step-4"><span class="step-number">Step 4</span>Replace the known pose with a camera</h2>
    <div class="step-split">
      <div>
        <p>A real robot would not be given the object’s pose, so I replaced it with depth and an object mask from a wrist camera.</p>
        <p>A pretrained encoder summarizes the images, and a recurrent network (GRU) remembers the object when it leaves the view. The robot learned to turn until it finds the cube, and reached a 99% average success rate.</p>
        <p>I then moved to a harder object, the longer bar shown at the top, which it can only grasp by lining up its gripper.</p>
      </div>
      {% include clip.liquid name="legged_vision_search" caption="The robot turns until the cube comes into view. Left: depth (top) and masked depth (bottom)." %}
    </div>
  </section>

  <section aria-labelledby="limits">
    <h2 id="limits">What remained hard</h2>
    <p>The remaining failures came mostly from self-collision and joint limits. The policy also never chooses an explicit grasp pose, so it must discover how to grasp each object by trial and error. As a next step I tested AnyGrasp as a source of grasp targets, but its predictions jumped between frames.</p>
    <div class="clip-row">
      {% include clip.liquid name="legged_cube_fail" caption="A failed attempt with a known cube pose." %}
      {% include clip.liquid name="legged_anygrasp" caption="AnyGrasp’s predicted grasp (blue) shifts as the camera moves." %}
    </div>
  </section>
</div>
