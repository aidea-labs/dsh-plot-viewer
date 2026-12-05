# DSH Plot Viewer 的 R 启动配置
# 感谢 ChatGPT 协助实现 R 绘图接入并补充代码注释。

local({
  # 先执行用户原来的启动配置，让 R 自己选择绘图设备和输出文件。
  original_profile <- Sys.getenv("DSH_ORIGINAL_R_PROFILE_USER")
  profiles <- if (nzchar(original_profile)) original_profile else c(".Rprofile", "~/.Rprofile")
  profiles <- path.expand(profiles)
  profiles <- profiles[file.exists(profiles) & !dir.exists(profiles)]
  if (length(profiles) && normalizePath(profiles[1L]) != normalizePath(Sys.getenv("R_PROFILE_USER"))) {
    sys.source(profiles[1L], envir = .GlobalEnv)
  }

  # 配置 DSH_PLOT_DIR 目录
  plot_dir <- Sys.getenv("DSH_PLOT_DIR")
  if (!dir.exists(plot_dir)) return(invisible(NULL))

  # 初始化插件用来记录画布状态的变量
  recording_devices <- integer()
  last_plots <- list()

  # 在 R 开始画新的一页前开启记录，绘图设备仍由 R 决定。
  prepare_capture <- function() {
    if (grDevices::dev.cur() == 1L) grDevices::dev.size()
    device <- grDevices::dev.cur()
    if (device %in% recording_devices) return(invisible(NULL))
    grDevices::dev.control(displaylist = "enable")
    recording_devices <<- c(recording_devices, device)
  }
  setHook("before.plot.new", function() try(prepare_capture(), silent = TRUE))
  setHook("before.grid.newpage", function() try(prepare_capture(), silent = TRUE))

  publish_plot <- function() {
    devices <- grDevices::dev.list()
    recording_devices <<- intersect(recording_devices, devices)
    last_plots <<- last_plots[names(last_plots) %in% as.character(devices)]
    source_device <- grDevices::dev.cur()
    if (source_device == 1L) return(invisible(NULL))

    if (source_device %in% recording_devices) {
      plot <- grDevices::recordPlot()
      draw <- grDevices::replayPlot
    } else if ("grid" %in% loadedNamespaces()) {
      # grid.grab() 会初始化空白设备，只在已有 grid 绘图记录时使用它。
      grid_state <- Find(function(state) identical(attr(state, "pkgName"), "grid"), grDevices::recordPlot())
      if (!is.list(grid_state) || !length(grid_state) || is.null(grid_state[[1L]])) return(invisible(NULL))
      plot <- grid::grid.grab(warn = 0, wrap = TRUE, name = "dsh-plot")
      draw <- grid::grid.draw
    } else {
      return(invisible(NULL))
    }
    device_key <- as.character(source_device)
    if (is.null(plot) || identical(plot, last_plots[[device_key]])) return(invisible(NULL))

    size <- grDevices::dev.size("in")
    timestamp <- sprintf("%.0f", as.numeric(Sys.time()) * 1e9)
    path <- tempfile(paste0(timestamp, "_r_"), tmpdir = plot_dir, fileext = ".png")
    temp_path <- sub("\\.png$", ".tmp", path)
    copy_device <- NULL
    on.exit({
      if (!is.null(copy_device) && copy_device %in% grDevices::dev.list()) grDevices::dev.off(copy_device)
      if (source_device %in% grDevices::dev.list() && !identical(grDevices::dev.cur(), source_device)) {
        grDevices::dev.set(source_device)
      }
      unlink(temp_path)
    })

    # 把记录重画到临时 PNG 上，原来的设备继续负责输出原文件。
    grDevices::png(temp_path, width = size[1L], height = size[2L], units = "in", res = 150)
    copy_device <- grDevices::dev.cur()
    draw(plot)
    grDevices::dev.off(copy_device)
    # 文件写完整后才改名为 .png，侧栏就不会读到半张图。
    if (file.exists(temp_path) && !file.rename(temp_path, path)) {
      stop("Could not publish the PNG to the plot directory")
    }
    last_plots[[device_key]] <<- plot
  }

  # 每跑完一条顶层语句，例如 plot() 或 print(p)，就检查一次画布。
  invisible(addTaskCallback(function(...) {
    tryCatch(publish_plot(), error = function(error) {
      message("DSH Plot Viewer: ", conditionMessage(error))
    })
    TRUE
  }, name = "dsh-plot-viewer"))
})
