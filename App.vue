<script>
	export default {
		onLaunch() {
			const token = uni.getStorageSync('token')
			if (!token) {
				uni.reLaunch({ url: '/pages/login/login' })
			}
		},
		onShow() {
			// App Show
		},
		onHide() {
			// App Hide
		}
	}
</script>

<style lang="scss">
	@import "@/uni_modules/uview-plus/index.scss";
	/*每个页面公共css */
</style>
