#!/usr/bin/python3
# -*- coding: utf-8 -*-
#
# Copyright (C) 2026 - Present Song Tan, Inc. All Rights Reserved
#
# @Author : Song Tan
# @Email  : sepinetam@gmail.com
# @File   : plot_bridge/backend.py

import os
from pathlib import Path
from time import time_ns
from uuid import uuid4

from matplotlib.backend_bases import FigureManagerBase
from matplotlib.backends.backend_agg import FigureCanvasAgg


class FigureManager(FigureManagerBase):

    def show(self):
        output_dir = Path(
            os.environ.get("DSH_PLOT_DIR", "/tmp/dsh-plots")
        )
        output_dir.mkdir(parents=True, exist_ok=True)

        path = output_dir / f"{time_ns()}_{uuid4().hex}.png"

        temp_path = path.with_suffix(".tmp")

        self.canvas.figure.savefig(temp_path, format="png")
        temp_path.replace(path)

class FigureCanvas(FigureCanvasAgg):
    manager_class = FigureManager
