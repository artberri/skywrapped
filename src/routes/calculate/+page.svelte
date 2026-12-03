<script lang="ts">
	import { goto } from "$app/navigation";
	import Logo from "#lib/components/2026/Logo.svelte";
	import Tunnel from "#lib/components/2026/Tunnel.svelte";
	import { themes } from "#lib/components/2026/themes.ts";
	import { onMount } from "svelte";
	import type { PageProps } from "./$types";

  let progress = $state(0);
  let message = $state("Analyzing your posts...");
  let { data }: PageProps = $props();
  let { handle, year } = $derived(data);

  onMount(async () => {
    let lastDataReceived = Date.now();
    let fakeProgressInterval: ReturnType<typeof setInterval> | null = null;
    let isRequestComplete = false;
    const MAX_FAKE_PROGRESS = 95; // Never exceed this with fake progress

    // Messages from the server, matching progress thresholds
    const progressMessages = [
      { threshold: 0, message: "Analyzing your posts..." },
      { threshold: 14, message: "Analyzing your posts..." },
      { threshold: 28, message: "Counting your followers..." },
      { threshold: 42, message: "Finding your top moments..." },
      { threshold: 57, message: "Calculating engagement..." },
      { threshold: 69, message: "Counting your likes..." },
      { threshold: 81, message: "Counting your bookmarks..." },
      { threshold: 92, message: "Wrapping up your year..." },
      { threshold: 100, message: "Saving your wrapped..." },
    ];

    // Get message based on current progress
    const getMessageForProgress = (currentProgress: number): string => {
      // Find the highest threshold that is <= currentProgress
      for (let i = progressMessages.length - 1; i >= 0; i--) {
        if (currentProgress >= (progressMessages[i]?.threshold ?? 0)) {
          return progressMessages[i]?.message ?? '';
        }
      }
      return progressMessages[0]?.message ?? '';
    };

    // Fallback progress mechanism
    const startFakeProgress = () => {
      fakeProgressInterval = setInterval(() => {
        if (isRequestComplete) {
          if (fakeProgressInterval) {
            clearInterval(fakeProgressInterval);
            fakeProgressInterval = null;
          }
          return;
        }

        const timeSinceLastData = Date.now() - lastDataReceived;
        if (timeSinceLastData >= 400) {
          // Increment by random amount between 15-20%
          const increment = Math.random() * 5 + 15; // 15 to 20
          const newProgress = Math.round(Math.min(progress + increment, MAX_FAKE_PROGRESS));
          progress = newProgress;
          // Update message based on new progress
          message = getMessageForProgress(newProgress);
        }
      }, 400);
    };

    try {
      // Start the fallback progress mechanism
      startFakeProgress();

      const response = await fetch("/api/calculate");
      if (!response.ok) {
        // If unauthorized, redirect to home
        if (response.status === 401) {
          goto("/");
          return;
        }
        throw new Error("Failed to start calculation");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No response body");
      }

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          isRequestComplete = true;
          progress = 100; // Set to 100% on completion
          if (fakeProgressInterval) {
            clearInterval(fakeProgressInterval);
            fakeProgressInterval = null;
          }
          break;
        }

        lastDataReceived = Date.now(); // Update timestamp when data is received

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            try {
              const parsed = JSON.parse(data);

              if (parsed.done) {
                isRequestComplete = true;
                progress = 100; // Set to 100% on completion
                if (fakeProgressInterval) {
                  clearInterval(fakeProgressInterval);
                  fakeProgressInterval = null;
                }
                // Calculation complete, redirect or show success
                goto(`/${year}/${handle}`);
                return;
              }

              if (parsed.error) {
                console.error("Calculation error:", parsed.error);
                isRequestComplete = true;
                if (fakeProgressInterval) {
                  clearInterval(fakeProgressInterval);
                  fakeProgressInterval = null;
                }
                goto("/error");
                return;
              }

              if (parsed.step !== undefined && parsed.message && parsed.progress !== undefined) {
                // Ensure messageIndex stays within bounds
                message = parsed.message;
                progress = parsed.progress; // Real progress from server overrides fake progress
                lastDataReceived = Date.now(); // Update timestamp
              }
            } catch (e) {
              console.error("Failed to parse SSE data:", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error during calculation:", error);
      isRequestComplete = true;
      if (fakeProgressInterval) {
        clearInterval(fakeProgressInterval);
        fakeProgressInterval = null;
      }
      goto("/error");
    }
  });
</script>

<svelte:head>
	<title>Calculating your year on Bluesky - Sky Wrapped</title>
</svelte:head>

<div class="calculating">
	<div class="sw26-bg" aria-hidden="true">
		<Tunnel theme={themes.violet} opacity={0.85} />
	</div>

	<main>
		<div class="spin">
			<Logo size={48} name={false} />
		</div>
		<p class="percent">{progress}%</p>
		<p class="message" aria-live="polite">{message}</p>
		<div
			class="bar"
			role="progressbar"
			aria-valuenow={progress}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-label="Wrapping your year"
		>
			<div class="fill" style:width="{progress}%"></div>
		</div>
	</main>
</div>

<style>
	.calculating {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: #0e0c16;
		color: #f4f1fa;
		/* app.css sets every element's font to this variable. */
		--font-sans: "Figtree", system-ui, -apple-system, sans-serif;
		-webkit-font-smoothing: antialiased;
	}

	main {
		position: relative;
		z-index: 2;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 18px;
		padding: 24px;
		box-sizing: border-box;
	}

	.spin {
		display: flex;
		animation: spin 6s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
		}
	}

	p {
		margin: 0;
		color: inherit;
	}

	.percent {
		font-family: "Unbounded", "Arial Black", system-ui, sans-serif;
		font-weight: 800;
		font-size: 96px;
		letter-spacing: -0.03em;
		line-height: 1;
		color: #a99bff;
		font-variant-numeric: tabular-nums;
	}

	.message {
		font-size: 20px;
		font-weight: 700;
		text-align: center;
		background: rgba(14, 12, 22, 0.7);
		padding: 6px 14px;
		border-radius: 999px;
	}

	.bar {
		width: 240px;
		height: 8px;
		margin-top: 10px;
		border-radius: 8px;
		background: rgba(244, 241, 250, 0.18);
		overflow: hidden;
	}

	.fill {
		height: 100%;
		border-radius: 8px;
		background: #a99bff;
		transition: width 0.4s ease-out;
	}
</style>
