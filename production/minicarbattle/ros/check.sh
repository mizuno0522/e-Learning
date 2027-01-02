#!/bin/bash
# 本物の ROS 2 Humble で mini を確かめる（コンテナの中で実行）: check.sh build のあと、ok / name / slow / fixed
set +u; source /opt/ros/humble/setup.bash; K=$1
if [ $K = build ]; then mkdir -p /tmp/w/src; cp -r /src/mini /tmp/w/src/; cd /tmp/w; colcon build 2>&1 | tail -2; exit; fi
source /tmp/w/install/setup.bash; cd /tmp; rm -rf run1
case $K in ok) export ROS_DOMAIN_ID=11;; name) export ROS_DOMAIN_ID=12;; slow) export ROS_DOMAIN_ID=13;; *) export ROS_DOMAIN_ID=14;; esac
go(){ timeout 40 ros2 launch mini mini.launch.py "$@" > /tmp/$K.txt 2>&1 & sleep 7; }
run(){ timeout 8 ros2 topic pub --once /run std_msgs/msg/Bool "{data: true}" | tail -1; }
echo "=== $K"
case $K in
 ok) go; ros2 node list; ros2 topic list; run; timeout -s INT 4 ros2 topic hz /scan | head -2; timeout 5 ros2 topic echo --once /odom | grep -A2 position; ros2 param get /follower speed; ros2 param set /follower speed 2.5; timeout -s INT 6 ros2 bag record -a -o run1 >/dev/null 2>&1; ros2 bag info run1 | grep -E "Duration|/odom";;
 name) go fault:=name; ros2 node info /guard | grep scan; ros2 topic info /scan_front; run; sleep 6;;
 slow) go fault:=slow; timeout -s INT 9 ros2 topic hz /scan | head -2; run; sleep 6;;
 fixed) (timeout 30 ros2 run mini car --ros-args -p box:=true > /tmp/$K.txt 2>&1 & timeout 30 ros2 run mini follower >/dev/null 2>&1 & timeout 30 ros2 run mini guard >/dev/null 2>&1 &); sleep 6; run; sleep 7; timeout 5 ros2 topic echo --once /odom | grep -E "^    *x:" | head -1; echo "当たった回数 $(grep -c 当たり /tmp/$K.txt)";;
esac
grep -E "当たり|周|Error" /tmp/$K.txt | head -4
