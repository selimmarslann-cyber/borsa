// SPDX-License-Identifier: MIT
// Swap Router Contract (Non-Custodial)
// Routes swaps through DEXes and collects platform fee

pragma solidity ^0.8.20;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

interface IUniswapV2Router {
    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);
}

interface IUniswapV3Router {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256 amountOut);
}

contract SwapRouter {
    address public owner;
    uint256 public feeBps; // Fee in basis points (e.g., 10 = 0.1%)
    address public feeReceiver;
    
    // DEX router addresses
    address public uniswapV2Router;
    address public uniswapV3Router;
    
    event SwapExecuted(
        address indexed user,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 amountOut,
        uint256 feeAmount
    );
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor(
        address _feeReceiver,
        uint256 _feeBps,
        address _uniswapV2Router,
        address _uniswapV3Router
    ) {
        owner = msg.sender;
        feeReceiver = _feeReceiver;
        feeBps = _feeBps;
        uniswapV2Router = _uniswapV2Router;
        uniswapV3Router = _uniswapV3Router;
    }
    
    /**
     * @notice Swap exact tokens for tokens with platform fee
     * @param tokenIn Input token address
     * @param tokenOut Output token address
     * @param amountIn Input amount
     * @param minAmountOut Minimum output amount (slippage protection)
     * @param path Swap path (for multi-hop)
     * @param dexType DEX type: 0 = Uniswap V2, 1 = Uniswap V3
     * @param deadline Transaction deadline
     */
    function swapExactTokensForTokensWithFee(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut,
        address[] calldata path,
        uint8 dexType,
        uint256 deadline
    ) external returns (uint256 amountOut) {
        require(block.timestamp <= deadline, "Expired");
        require(amountIn > 0, "Invalid amount");
        
        // Transfer tokens from user
        IERC20(tokenIn).transferFrom(msg.sender, address(this), amountIn);
        
        // Calculate fee
        uint256 feeAmount = (amountIn * feeBps) / 10000;
        uint256 swapAmount = amountIn - feeAmount;
        
        // Transfer fee to fee receiver
        if (feeAmount > 0) {
            IERC20(tokenIn).transfer(feeReceiver, feeAmount);
        }
        
        // Approve DEX router
        IERC20(tokenIn).approve(dexType == 0 ? uniswapV2Router : uniswapV3Router, swapAmount);
        
        // Execute swap based on DEX type
        if (dexType == 0) {
            // Uniswap V2
            require(path.length >= 2, "Invalid path");
            address[] memory swapPath = path;
            swapPath[0] = tokenIn;
            swapPath[swapPath.length - 1] = tokenOut;
            
            uint[] memory amounts = IUniswapV2Router(uniswapV2Router).swapExactTokensForTokens(
                swapAmount,
                minAmountOut,
                swapPath,
                msg.sender,
                deadline
            );
            amountOut = amounts[amounts.length - 1];
        } else {
            // Uniswap V3 (simplified - would need proper params)
            // TODO: Implement Uniswap V3 swap logic
            revert("Uniswap V3 not yet implemented");
        }
        
        require(amountOut >= minAmountOut, "Slippage exceeded");
        
        emit SwapExecuted(msg.sender, tokenIn, tokenOut, amountIn, amountOut, feeAmount);
        
        return amountOut;
    }
    
    /**
     * @notice Update fee configuration (owner only)
     */
    function updateFeeConfig(address _feeReceiver, uint256 _feeBps) external onlyOwner {
        require(_feeReceiver != address(0), "Invalid fee receiver");
        require(_feeBps <= 100, "Fee too high"); // Max 1%
        feeReceiver = _feeReceiver;
        feeBps = _feeBps;
    }
    
    /**
     * @notice Update DEX router addresses (owner only)
     */
    function updateDexRouters(address _uniswapV2Router, address _uniswapV3Router) external onlyOwner {
        uniswapV2Router = _uniswapV2Router;
        uniswapV3Router = _uniswapV3Router;
    }
    
    /**
     * @notice Emergency withdraw (owner only)
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner, amount);
    }
}

