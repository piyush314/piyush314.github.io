---
layout: post
title: "New preprint: Ghosts of Softmax"
seo_title: Ghosts of Softmax — Step Sizes in Cross-Entropy Training
date: 2026-03-13 15:42:12-0400
last_modified_at: 2026-12-29
description: Ghosts of Softmax shows how complex zeros of the softmax denominator can flag a training step that risks a loss spike or a drop in accuracy.
og_image: /assets/img/cross-entropy/complex-zeros-softmax.png
inline: false
related_posts: false
summary: Complex zeros of the softmax denominator help predict when a training step is too large.
resources:
  arXiv: https://arxiv.org/abs/2603.13552
  Code: https://github.com/piyush314/ghosts-of-softmax
---

**Ghosts of Softmax: Complex Singularities That Limit Safe Step Sizes in Cross-Entropy**

[Paper (arXiv)]({{ page.resources.arXiv }}) · [PDF](https://arxiv.org/pdf/2603.13552) · [Code]({{ page.resources.Code }}) · [AlphaSignal coverage]({{ site.data.coverage.ghosts_of_softmax }})

How can a single training step cause a sharp drop in accuracy? A common way to assess a proposed update is to approximate the cross-entropy loss near the current model. The question is how far we can trust that approximation.

The softmax denominator is always positive for real steps. Extend the step size into the complex plane, though, and the denominator can vanish. These zeros are the “ghosts” in the title. The nearest one limits how far the Taylor series for the loss can converge when the logits vary linearly along the update.

## Key results

- **Step size bound.** With linearized logits, the exact convergence radius for binary cross-entropy is $$\rho^* = \sqrt{\delta^2 + \pi^2} / \Delta_a$$. For multiclass problems, one Jacobian-vector product gives the lower bound $$\rho_a = \pi / \Delta_a$$.
- **Tests across six architectures.** No model failed for a normalized step $$r = \tau/\rho_a < 1$$ in these tests. Some models collapsed when $$r \ge 1$$.
- **Learning rate control.** The rule $$\eta = r\,\rho_a / \|v\|$$ reached 85.3% accuracy on CIFAR-10 with ResNet-18, compared with 82.6% for the best fixed rate. It also survived learning rate spikes of up to 10,000 times the baseline in tests where gradient clipping failed.

For a visual explanation, see [how complex zeros limit the Taylor series]({% post_url 2026-09-16-cross-entropy-is-a-polynomial-in-a-trench-coat %}#8-the-ghosts-of-the-same-sum) in my essay on cross-entropy.
