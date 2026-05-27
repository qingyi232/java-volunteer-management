import asyncio
from playwright.async_api import async_playwright
import time

async def test_volunteer_system():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        context = await browser.new_context(viewport={'width': 1920, 'height': 1080})
        page = await context.new_page()
        
        print("=" * 80)
        print("开始测试志愿服务活动管理系统")
        print("=" * 80)
        
        # 1. 访问登录页面
        print("\n[步骤 1] 访问登录页面...")
        try:
            await page.goto('http://localhost:3000', wait_until='networkidle', timeout=10000)
            await page.screenshot(path='screenshots/01_login_page.png')
            print("✓ 登录页面加载成功")
            print(f"  页面标题: {await page.title()}")
        except Exception as e:
            print(f"✗ 登录页面加载失败: {e}")
            await browser.close()
            return
        
        # 2. 登录
        print("\n[步骤 2] 执行登录操作...")
        try:
            await page.fill('input[placeholder*="用户名"], input[type="text"]', 'admin')
            await page.fill('input[placeholder*="密码"], input[type="password"]', 'admin123')
            await page.screenshot(path='screenshots/02_login_filled.png')
            
            await page.click('button:has-text("登录"), button[type="submit"]')
            await page.wait_for_load_state('networkidle', timeout=10000)
            await asyncio.sleep(2)
            
            current_url = page.url
            print(f"✓ 登录成功,当前URL: {current_url}")
        except Exception as e:
            print(f"✗ 登录失败: {e}")
            await page.screenshot(path='screenshots/02_login_error.png')
            await browser.close()
            return
        
        # 3. Dashboard页面检查
        print("\n[步骤 3] 检查Dashboard页面...")
        try:
            await page.screenshot(path='screenshots/03_dashboard.png', full_page=True)
            
            # 检查统计卡片
            stat_cards = await page.query_selector_all('.stat-card, [class*="stat"], [class*="card"]')
            print(f"  - 统计卡片数量: {len(stat_cards)}")
            
            # 检查图表
            charts = await page.query_selector_all('canvas, [class*="chart"]')
            print(f"  - 图表数量: {len(charts)}")
            
            # 检查公告区域
            announcements = await page.query_selector('[class*="announcement"], [class*="notice"]')
            if announcements:
                print(f"  - 公告区域: 存在")
            else:
                print(f"  - 公告区域: 未找到")
            
            print("✓ Dashboard页面检查完成")
        except Exception as e:
            print(f"✗ Dashboard页面检查失败: {e}")
        
        # 4. 活动管理页面
        print("\n[步骤 4] 访问活动管理页面...")
        try:
            await page.click('a:has-text("活动管理"), [href*="activity"]')
            await page.wait_for_load_state('networkidle', timeout=10000)
            await asyncio.sleep(2)
            await page.screenshot(path='screenshots/04_activity_management.png', full_page=True)
            
            # 检查活动卡片
            activity_cards = await page.query_selector_all('[class*="activity-card"], [class*="card"]')
            print(f"  - 活动卡片数量: {len(activity_cards)}")
            
            # 检查搜索栏
            search_bar = await page.query_selector('input[type="search"], input[placeholder*="搜索"]')
            if search_bar:
                print(f"  - 搜索栏: 存在")
            else:
                print(f"  - 搜索栏: 未找到")
            
            # 检查筛选按钮
            filter_buttons = await page.query_selector_all('button[class*="filter"], .filter-btn')
            print(f"  - 筛选按钮数量: {len(filter_buttons)}")
            
            print("✓ 活动管理页面检查完成")
        except Exception as e:
            print(f"✗ 活动管理页面访问失败: {e}")
            await page.screenshot(path='screenshots/04_activity_error.png')
        
        # 5. 用户管理页面
        print("\n[步骤 5] 访问用户管理页面...")
        try:
            await page.click('a:has-text("用户管理"), [href*="user"]')
            await page.wait_for_load_state('networkidle', timeout=10000)
            await asyncio.sleep(2)
            await page.screenshot(path='screenshots/05_user_management.png', full_page=True)
            
            # 检查用户表格
            table = await page.query_selector('table, [class*="table"]')
            if table:
                print(f"  - 用户列表表格: 存在")
            else:
                print(f"  - 用户列表表格: 未找到")
            
            # 测试角色筛选
            try:
                volunteer_btn = await page.query_selector('button:has-text("志愿者")')
                if volunteer_btn:
                    await volunteer_btn.click()
                    await asyncio.sleep(1)
                    await page.screenshot(path='screenshots/05_user_filter_volunteer.png')
                    print(f"  - 点击'志愿者'筛选按钮: 成功")
                    
                    all_btn = await page.query_selector('button:has-text("全部")')
                    if all_btn:
                        await all_btn.click()
                        await asyncio.sleep(1)
                        await page.screenshot(path='screenshots/05_user_filter_all.png')
                        print(f"  - 点击'全部'筛选按钮: 成功")
            except Exception as e:
                print(f"  - 角色筛选测试失败: {e}")
            
            print("✓ 用户管理页面检查完成")
        except Exception as e:
            print(f"✗ 用户管理页面访问失败: {e}")
            await page.screenshot(path='screenshots/05_user_error.png')
        
        # 6. 活动签到页面
        print("\n[步骤 6] 访问活动签到页面...")
        try:
            await page.click('a:has-text("活动签到"), [href*="checkin"], [href*="sign"]')
            await page.wait_for_load_state('networkidle', timeout=10000)
            await asyncio.sleep(2)
            await page.screenshot(path='screenshots/06_checkin.png', full_page=True)
            
            # 点击第一个活动
            first_activity = await page.query_selector('[class*="activity-item"]:first-child, .activity-list > *:first-child')
            if first_activity:
                await first_activity.click()
                await asyncio.sleep(1)
                await page.screenshot(path='screenshots/06_checkin_detail.png', full_page=True)
                print(f"  - 点击第一个活动: 成功")
                
                # 检查志愿者列表
                volunteer_list = await page.query_selector('[class*="volunteer-list"], [class*="volunteer"]')
                if volunteer_list:
                    print(f"  - 志愿者列表: 显示")
                else:
                    print(f"  - 志愿者列表: 未显示")
            else:
                print(f"  - 未找到活动项")
            
            print("✓ 活动签到页面检查完成")
        except Exception as e:
            print(f"✗ 活动签到页面访问失败: {e}")
            await page.screenshot(path='screenshots/06_checkin_error.png')
        
        # 7. 公告管理页面
        print("\n[步骤 7] 访问公告管理页面...")
        try:
            await page.click('a:has-text("公告管理"), [href*="announcement"], [href*="notice"]')
            await page.wait_for_load_state('networkidle', timeout=10000)
            await asyncio.sleep(2)
            await page.screenshot(path='screenshots/07_announcement.png', full_page=True)
            
            # 检查公告列表
            announcements = await page.query_selector_all('[class*="announcement-item"], [class*="notice-item"]')
            print(f"  - 公告数量: {len(announcements)}")
            
            print("✓ 公告管理页面检查完成")
        except Exception as e:
            print(f"✗ 公告管理页面访问失败: {e}")
            await page.screenshot(path='screenshots/07_announcement_error.png')
        
        # 8. 个人中心
        print("\n[步骤 8] 访问个人中心...")
        try:
            # 悬停在头像上
            avatar = await page.query_selector('[class*="avatar"], [class*="profile"]')
            if avatar:
                await avatar.hover()
                await asyncio.sleep(1)
                
                # 点击个人中心
                profile_link = await page.query_selector('a:has-text("个人中心"), [href*="profile"]')
                if profile_link:
                    await profile_link.click()
                    await page.wait_for_load_state('networkidle', timeout=10000)
                    await asyncio.sleep(2)
                    await page.screenshot(path='screenshots/08_profile.png', full_page=True)
                    print(f"  - 个人中心页面: 访问成功")
                else:
                    print(f"  - 未找到个人中心链接")
            else:
                print(f"  - 未找到头像元素")
            
            print("✓ 个人中心检查完成")
        except Exception as e:
            print(f"✗ 个人中心访问失败: {e}")
            await page.screenshot(path='screenshots/08_profile_error.png')
        
        print("\n" + "=" * 80)
        print("测试完成!")
        print("=" * 80)
        print("\n所有截图已保存到 screenshots/ 目录")
        
        await asyncio.sleep(3)
        await browser.close()

if __name__ == '__main__':
    import os
    os.makedirs('screenshots', exist_ok=True)
    asyncio.run(test_volunteer_system())
