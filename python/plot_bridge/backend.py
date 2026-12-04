#!/usr/bin/python3
# -*- coding: utf-8 -*-
#
# Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
#
# @Author : Song Tan
# @Email  : sepinetam@gmail.com
# @File   : plot_bridge/backend.py

from __future__ import annotations

import os
from functools import cached_property
from pathlib import Path
from time import time_ns
from uuid import uuid4

from matplotlib.backend_bases import FigureManagerBase
from matplotlib.backends.backend_agg import FigureCanvasAgg
from matplotlib.figure import Figure


class FigureMetadata:
    def __init__(self, fig: Figure) -> None:
        self.fig = fig
        self.timestamp = time_ns()

    @cached_property
    def is_multi_plot(self) -> bool:
        """Return whether more than one subplot cell contains data."""
        used_cells = set()
        for axes in self.fig.axes:
            if not axes.has_data() or axes.get_label() == "<colorbar>":
                continue
            cell = axes.get_subplotspec()
            if cell is not None:
                used_cells.add(cell)

        return len(used_cells) > 1

    def _plot_title(self) -> str:
        # 先检查是否有总标题
        if (suptitle := self.fig.get_suptitle()):
            return suptitle

        # 对于没有总标题的拼图就直接返回拼图
        if self.is_multi_plot:
            return "Multipanel figure"

        # 对单图直接检查 axes 就行
        if self.fig.axes:
            return self.fig.axes[0].get_title() or "Untitled"
        return "Untitled"

    def _plot_description(self) -> str:
        ...

    @property
    def metadata(self) -> dict[str, str]:
        _metadata: dict[str, str] = {}

        def add_field(key: str, value: str | int | None) -> None:
            if value is None:
                return
            text = str(value).replace("\0", "").strip()
            if text:
                _metadata[key] = text

        add_field("timestamp", self.timestamp)
        add_field("Title", self._plot_title())

        return _metadata


class FigureManager(FigureManagerBase):

    def show(self):
        output_dir = Path(
            os.environ.get("DSH_PLOT_DIR", "/tmp/dsh-plots")
        )
        output_dir.mkdir(parents=True, exist_ok=True)

        figure = self.canvas.figure

        # 构建 metadata
        metadata = FigureMetadata(figure)

        path = output_dir / f"{metadata.timestamp}_{uuid4().hex}.png"
        temp_path = path.with_suffix(".tmp")
        figure.savefig(temp_path, format="png", metadata=metadata.metadata)
        temp_path.replace(path)

class FigureCanvas(FigureCanvasAgg):
    manager_class = FigureManager
